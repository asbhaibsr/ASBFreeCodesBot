"""🔗 v0 (Asad: "banner wali image nahi aa rahi, link lagaye hain"): admin koi bhi link de — Google Drive, Telegram post,
Dropbox, GitHub, imgbb / imgur jaisa page, ChatGPT ki photo (jo kuch ghante baad band ho jaati hai), YouTube (thumbnail) —
server us link se asli photo / video nikaal kar apne paas (Telegram log channel) rakh leta hai. Fir wo hamesha aur jaldi khulti hai.

Sirf admin ke liye (site_app.py -> /api/admin/grab). Private / andar ke address (localhost, 10.x, 169.254…) par kabhi nahi jaata.
Copyright by - @asbhaibsr
"""
import asyncio
import html
import ipaddress
import re
import socket
from urllib.parse import urljoin, urlsplit

MAX_BYTES = 20 * 1024 * 1024
PAGE_BYTES = 1_500_000
UA = "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36"


class GrabError(Exception):
    """Admin ko dikhne wali chhoti galti (Hinglish)."""


def norm(u: str) -> str:
    """Share wale link ko seedhe file wale link me badlo (jahan ho sake)."""
    u = (u or "").strip()
    m = re.search(r"drive\.google\.com/(?:file/d/|open\?(?:.*&)?id=|uc\?(?:.*&)?id=|thumbnail\?(?:.*&)?id=)([A-Za-z0-9_-]{10,})", u)
    if m:
        return f"https://drive.google.com/uc?export=download&id={m.group(1)}"
    m = re.search(r"docs\.google\.com/uc\?(?:.*&)?id=([A-Za-z0-9_-]{10,})", u)
    if m:
        return f"https://drive.google.com/uc?export=download&id={m.group(1)}"
    if re.match(r"^https?://(?:www\.)?dropbox\.com/", u, re.I):
        u = re.sub(r"([?&])dl=0(&|$)", r"\1raw=1\2", u)
        if not re.search(r"[?&](?:raw|dl)=1(&|$)", u):
            u += ("&" if "?" in u else "?") + "raw=1"
        return u
    m = re.match(r"^https?://github\.com/([^/]+)/([^/]+)/blob/(.+)$", u, re.I)
    if m:
        return f"https://raw.githubusercontent.com/{m.group(1)}/{m.group(2)}/{m.group(3)}"
    m = re.search(r"(?:youtube\.com/(?:watch\?(?:.*&)?v=|shorts/|embed/|live/)|youtu\.be/)([A-Za-z0-9_-]{11})", u)
    if m:
        return f"https://i.ytimg.com/vi/{m.group(1)}/hqdefault.jpg"
    m = re.match(r"^https?://(?:www\.)?t(?:elegram)?\.me/(?:s/)?([A-Za-z0-9_]{4,})/(\d+)(?:\?.*)?$", u, re.I)
    if m:                                     # public channel ki post — embed page me photo ka seedha link hota hai
        return f"https://t.me/{m.group(1)}/{m.group(2)}?embed=1&mode=tme"
    return u


# page ka "aam" logo (Telegram / Instagram / ChatGPT share wala) — ye admin ki photo nahi hai
GENERIC = re.compile(r"telegram\.org/img/|/t_logo|static\.cdninstagram\.com/rsrc|static\.xx\.fbcdn\.net/rsrc|abs\.twimg\.com/"
                     r"|cdn\.oaistatic\.com/|/og[-_]image|/default[-_]og|ssl\.gstatic\.com/", re.I)

_META = ("og:image:secure_url", "og:image:url", "og:image", "twitter:image", "twitter:image:src")


def _meta(page: str, prop: str) -> str:
    p = re.escape(prop)
    m = (re.search(r"<meta[^>]+(?:property|name)\s*=\s*[\"']" + p + r"[\"'][^>]*?content\s*=\s*[\"']([^\"']+)", page, re.I)
         or re.search(r"<meta[^>]+content\s*=\s*[\"']([^\"']+)[\"'][^>]*?(?:property|name)\s*=\s*[\"']" + p + r"[\"']", page, re.I))
    return html.unescape(m.group(1).strip()) if m else ""


def page_media(page: str, base: str) -> str:
    """HTML page (imgbb, imgur, Telegram post, Pinterest…) me asli photo ka link."""
    m = re.search(r"tgme_widget_message_photo_wrap[^>]*?background-image:\s*url\(['\"]?([^'\")]+)", page)
    if m:                                     # Telegram post: poori photo (og:image kabhi-kabhi chhoti hoti hai)
        return urljoin(base, html.unescape(m.group(1)))
    m = re.search(r"<video[^>]+src\s*=\s*[\"']([^\"']+\.mp4[^\"']*)", page, re.I)
    if m and "tgme_widget_message_video" in page:
        return urljoin(base, html.unescape(m.group(1)))
    for prop in _META:
        v = _meta(page, prop)
        if v and not v.startswith("data:"):
            return urljoin(base, v)
    m = re.search(r"<link[^>]+rel\s*=\s*[\"']image_src[\"'][^>]*href\s*=\s*[\"']([^\"']+)", page, re.I)
    return urljoin(base, html.unescape(m.group(1))) if m else ""


def _bad_ip(ip: str) -> bool:
    try:
        a = ipaddress.ip_address(ip.split("%", 1)[0])
    except ValueError:
        return True
    if getattr(a, "ipv4_mapped", None):
        a = a.ipv4_mapped
    return bool(a.is_private or a.is_loopback or a.is_link_local or a.is_multicast or a.is_reserved or a.is_unspecified
                or (a.version == 4 and a in ipaddress.ip_network("100.64.0.0/10")))


async def public_host(u: str, resolve=None) -> bool:
    """Sirf bahar ke (internet wale) address — server ke andar / ghar ke network wale nahi."""
    p = urlsplit(u)
    if p.scheme not in ("http", "https") or not p.hostname or p.username or p.password:
        return False
    host = p.hostname
    try:
        ipaddress.ip_address(host)
        ips = [host]
    except ValueError:
        if host.lower() in ("localhost",) or host.lower().endswith((".local", ".internal", ".localhost")):
            return False
        try:
            if resolve:
                ips = await resolve(host)
            else:
                infos = await asyncio.get_running_loop().getaddrinfo(host, p.port or (443 if p.scheme == "https" else 80),
                                                                     type=socket.SOCK_STREAM)
                ips = [i[4][0] for i in infos]
        except Exception:
            return False
    return bool(ips) and not any(_bad_ip(str(x)) for x in ips)


def mime_of(b: bytes, kind: str) -> str:
    b = bytes(b[:16])
    if b[:3] == b"\xff\xd8\xff":
        return "image/jpeg"
    if b[:8] == b"\x89PNG\r\n\x1a\n":
        return "image/png"
    if b[:4] == b"RIFF" and b[8:12] == b"WEBP":
        return "image/webp"
    if b[:6] in (b"GIF87a", b"GIF89a"):
        return "image/gif"
    if b[:4] == b"\x1a\x45\xdf\xa3":
        return "video/webm"
    if b[4:8] == b"ftyp":
        return "video/quicktime" if b[8:10] == b"qt" else ("image/heic" if kind == "image" else "video/mp4")
    return "image/jpeg" if kind == "image" else "video/mp4"


async def fetch(sess, url: str, sniff, resolve=None, _hops: int = 0):
    """Link se (bytes, mime, "image"/"video", aakhri link). Nahi mila to GrabError (admin ke liye saaf wajah)."""
    import aiohttp
    u = norm(url)
    for _ in range(6):
        if not await public_host(u, resolve):
            raise GrabError("Ye link khul nahi raha — poora https:// wala public link do")
        try:
            r = await sess.get(u, allow_redirects=False, headers={"User-Agent": UA, "Accept-Language": "en-IN,en;q=0.9",
                                                                 "Accept": "image/avif,image/webp,image/*,video/*,text/html;q=0.8,*/*;q=0.5"},
                               timeout=aiohttp.ClientTimeout(total=40, sock_connect=10, sock_read=25))
        except asyncio.TimeoutError:
            raise GrabError("Link bahut der se khul raha hai — dobara try karo ya photo Upload karo")
        except aiohttp.ClientError:
            raise GrabError("Link tak pahunch nahi paaye — link sahi hai?")
        try:
            if r.status in (301, 302, 303, 307, 308) and r.headers.get("Location"):
                u = norm(urljoin(str(r.url), r.headers["Location"]))
                continue
            host = (urlsplit(str(r.url)).hostname or "").lower()
            if host.endswith("accounts.google.com"):
                raise GrabError("Drive file 'Anyone with the link' par share karo, fir link do")
            if r.status != 200:
                raise GrabError(f"Link ne photo nahi di (error {r.status}) — link public hai? Nahi to Upload karo")
            ct = (r.headers.get("Content-Type") or "").split(";")[0].strip().lower()
            cl = r.headers.get("Content-Length") or ""
            if cl.isdigit() and int(cl) > MAX_BYTES:
                raise GrabError("File 20MB se badi hai — chhoti karke Upload karo")
            if "html" in ct or ct.startswith("text/"):
                if _hops >= 2:
                    raise GrabError("Is page me photo nahi mili — photo Upload karo")
                pb = bytearray()
                async for ch in r.content.iter_chunked(64 * 1024):
                    pb += ch
                    if len(pb) >= PAGE_BYTES:
                        break
                m = page_media(pb.decode("utf-8", "ignore"), str(r.url))
                if not m or GENERIC.search(m):
                    raise GrabError("Is page me apni photo nahi mili — photo ka seedha link do ya Upload karo")
                return await fetch(sess, m, sniff, resolve, _hops + 1)
            buf = bytearray()
            async for ch in r.content.iter_chunked(256 * 1024):
                buf += ch
                if len(buf) > MAX_BYTES:
                    raise GrabError("File 20MB se badi hai — chhoti karke Upload karo")
            kind = sniff(bytes(buf))
            if kind not in ("image", "video"):
                raise GrabError("Is link me photo / video nahi mili — photo Upload karo")
            return bytes(buf), (ct if ct.startswith(("image/", "video/")) else mime_of(buf, kind)), kind, u
        finally:
            r.release()
    raise GrabError("Link baar-baar ghoom raha hai (redirect) — photo Upload karo")
