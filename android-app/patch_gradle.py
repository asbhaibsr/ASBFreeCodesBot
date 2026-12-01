import os, re, sys
p = "android/app/build.gradle"; s = open(p).read()
run = os.environ.get("RUN_NUMBER", "1")
s = re.sub(r"versionCode\s+\d+", "versionCode " + run, s, 1)
sign = '''    signingConfigs {
        release {
            storeFile file("../../upload.keystore")
            storePassword System.getenv("KEY_PASS")
            keyAlias "upload"
            keyPassword System.getenv("KEY_PASS")
        }
    }
'''
assert "buildTypes {" in s, "buildTypes nahi mila"
s = s.replace("    buildTypes {", sign + "    buildTypes {", 1)
s = re.sub(r"(release\s*\{)", r"\1\n            signingConfig signingConfigs.release", s.split("buildTypes {", 1)[0] and s, count=0) if False else s
i = s.index("buildTypes {"); j = s.index("release {", i) + len("release {")
s = s[:j] + "\n            signingConfig signingConfigs.release" + s[j:]
open(p, "w").write(s); print("gradle signing patched")
