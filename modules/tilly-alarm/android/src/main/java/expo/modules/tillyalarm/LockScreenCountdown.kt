package expo.modules.tillyalarm

import android.app.AlarmManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.app.NotificationCompat
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale

/**
 * Pro: keeps the chosen countdown in a quiet, ongoing notification so it shows on the lock screen.
 * Re-drawn every midnight by an alarm, and after the phone restarts.
 */
object LockScreenCountdown {
  const val ACTION_REFRESH = "expo.modules.tillyalarm.LOCK_REFRESH"
  private const val PREFS = "tilly_lockscreen"
  private const val KEY = "countdown"
  private const val CHANNEL_ID = "tilly_lockscreen"
  private const val NOTIFICATION_ID = 4472

  private fun prefs(ctx: Context) = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

  /** data: { name, emoji, date "YYYY-MM-DD", time "HH:MM" or "", repeat, since } or null to remove. */
  fun set(ctx: Context, data: Map<String, Any?>?) {
    if (data == null) {
      prefs(ctx).edit().remove(KEY).apply()
      cancelRefresh(ctx)
      (ctx.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager).cancel(NOTIFICATION_ID)
      return
    }
    val o = JSONObject()
    o.put("name", data["name"]?.toString() ?: "")
    o.put("emoji", data["emoji"]?.toString() ?: "")
    o.put("date", data["date"]?.toString() ?: "")
    o.put("time", data["time"]?.toString() ?: "")
    o.put("repeat", data["repeat"] as? Boolean ?: false)
    o.put("since", data["since"] as? Boolean ?: false)
    prefs(ctx).edit().putString(KEY, o.toString()).apply()
    refresh(ctx)
  }

  fun refresh(ctx: Context) {
    val raw = prefs(ctx).getString(KEY, null) ?: return
    val o = try { JSONObject(raw) } catch (e: Exception) { return }
    post(ctx, o)
    scheduleMidnight(ctx)
  }

  private fun midnight(c: Calendar): Calendar {
    val m = c.clone() as Calendar
    m.set(Calendar.HOUR_OF_DAY, 0); m.set(Calendar.MINUTE, 0); m.set(Calendar.SECOND, 0); m.set(Calendar.MILLISECOND, 0)
    return m
  }

  private fun text(o: JSONObject): Pair<String, String> {
    val parts = o.optString("date").split("-")
    if (parts.size != 3) return Pair(o.optString("name"), "")
    val today = midnight(Calendar.getInstance())
    val t = Calendar.getInstance()
    t.set(parts[0].toInt(), parts[1].toInt() - 1, parts[2].toInt(), 0, 0, 0)
    t.set(Calendar.MILLISECOND, 0)
    if (o.optBoolean("repeat")) {
      t.set(Calendar.YEAR, today.get(Calendar.YEAR))
      if (t.before(today)) t.add(Calendar.YEAR, 1)
    }
    val dd = Math.round((t.timeInMillis - today.timeInMillis) / 86_400_000.0).toInt()
    val main = when {
      dd > 1 -> "$dd days to go"
      dd == 1 -> "1 day to go"
      dd == 0 -> "It's today!"
      o.optBoolean("since") -> if (-dd == 1) "1 day since" else "${-dd} days since"
      else -> "The day has arrived"
    }
    val date = SimpleDateFormat("EEE d MMM yyyy", Locale("en", "AU")).format(t.time)
    return Pair("${o.optString("emoji")} ${o.optString("name")}".trim(), "$main · $date")
  }

  private fun post(ctx: Context, o: JSONObject) {
    val nm = ctx.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      val ch = NotificationChannel(CHANNEL_ID, "Countdown on Lock Screen", NotificationManager.IMPORTANCE_LOW).apply {
        description = "Keeps your chosen countdown on the lock screen"
        setSound(null, null)
        enableVibration(false)
        setShowBadge(false)
        lockscreenVisibility = Notification.VISIBILITY_PUBLIC
      }
      nm.createNotificationChannel(ch)
    }
    val (title, body) = text(o)
    var icon = ctx.resources.getIdentifier("notification_icon", "drawable", ctx.packageName)
    if (icon == 0) icon = ctx.applicationInfo.icon
    val open = PendingIntent.getActivity(
      ctx, 7101, AlarmScheduler.launchIntent(ctx, null),
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
    )
    val n = NotificationCompat.Builder(ctx, CHANNEL_ID)
      .setSmallIcon(icon)
      .setContentTitle(title)
      .setContentText(body)
      .setOngoing(true)
      .setOnlyAlertOnce(true)
      .setSilent(true)
      .setShowWhen(false)
      .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
      .setPriority(NotificationCompat.PRIORITY_LOW)
      .setCategory(NotificationCompat.CATEGORY_STATUS)
      .setContentIntent(open)
      .build()
    try { nm.notify(NOTIFICATION_ID, n) } catch (_: SecurityException) {}
  }

  private fun refreshPending(ctx: Context): PendingIntent {
    val i = Intent(ctx, AlarmReceiver::class.java).setAction(ACTION_REFRESH)
    return PendingIntent.getBroadcast(ctx, 7102, i, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
  }

  private fun scheduleMidnight(ctx: Context) {
    val am = ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
    val next = midnight(Calendar.getInstance())
    next.add(Calendar.DAY_OF_YEAR, 1)
    next.add(Calendar.MINUTE, 1)
    // An inexact alarm is fine here: a minute or two after midnight is close enough.
    am.setAndAllowWhileIdle(AlarmManager.RTC, next.timeInMillis, refreshPending(ctx))
  }

  private fun cancelRefresh(ctx: Context) {
    (ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager).cancel(refreshPending(ctx))
  }
}
