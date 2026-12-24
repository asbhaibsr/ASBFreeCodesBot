/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
package com.asbhaibsr.games;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

/** Roz ki yaad (local notification) — phone par hi banti hai, server ki zaroorat nahi. */
public class Remind extends BroadcastReceiver {
    static final String CH = "daily";

    public static void schedule(Context c, int hours, String title, String text) { schedule(c, 0, hours, title, text); }

    /** v71: 4 alag yaad (slot 0-3) — har baar app khulne par sab nayi set hoti hain (purani apne aap hat jaati hai). */
    public static void schedule(Context c, int slot, int hours, String title, String text) {
        slot = Math.max(0, Math.min(3, slot));
        Intent i = new Intent(c, Remind.class);
        i.putExtra("t", title);
        i.putExtra("x", text);
        i.putExtra("n", slot);
        PendingIntent pi = PendingIntent.getBroadcast(c, 501 + slot, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am != null) am.set(AlarmManager.RTC, System.currentTimeMillis() + hours * 3600_000L, pi);
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onReceive(Context c, Intent in) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null || !nm.areNotificationsEnabled()) return;
        if (Build.VERSION.SDK_INT >= 26 && nm.getNotificationChannel(CH) == null) {
            nm.createNotificationChannel(new NotificationChannel(CH, "Games ki yaad", NotificationManager.IMPORTANCE_DEFAULT));
        }
        Intent open = new Intent(c, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(c, 502, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, CH) : new Notification.Builder(c);
        String t = in.getStringExtra("t"), x = in.getStringExtra("x");
        String body = x != null && !x.isEmpty() ? x : "Aaj ka level tumhara intezaar kar raha hai 🎮";
        b.setSmallIcon(R.drawable.ic_stat)
         .setContentTitle(t != null && !t.isEmpty() ? t : "ASB Games")
         .setContentText(body)
         .setStyle(new Notification.BigTextStyle().bigText(body))
         .setColor(0xFF7C3AED)
         .setAutoCancel(true)
         .setContentIntent(pi);
        try { nm.notify(1 + Math.max(0, Math.min(3, in.getIntExtra("n", 0))), b.build()); } catch (SecurityException ignored) { }
    }
}
