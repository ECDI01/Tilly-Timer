package expo.modules.tillyalarm

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import java.util.Calendar

object AlarmScheduler {
  const val ACTION_FIRE = "expo.modules.tillyalarm.FIRE"
  const val ACTION_STOP = "expo.modules.tillyalarm.STOP"
  const val ACTION_SNOOZE = "expo.modules.tillyalarm.SNOOZE"
  const val SNOOZE_SUFFIX = "#snooze"
  const val EXTRA_ID = "tillyAlarmId"

  /** Next time this alarm should ring, or null if it is switched off. */
  fun nextTime(a: AlarmData, now: Long = System.currentTimeMillis()): Long? {
    if (!a.enabled) return null
    if (a.atMs > 0L) return if (a.atMs > now) a.atMs else null
    val cal = Calendar.getInstance()
    cal.timeInMillis = now
    cal.set(Calendar.HOUR_OF_DAY, a.hour)
    cal.set(Calendar.MINUTE, a.minute)
    cal.set(Calendar.SECOND, 0)
    cal.set(Calendar.MILLISECOND, 0)
    for (i in 0..7) {
      val t = cal.timeInMillis
      val dow = cal.get(Calendar.DAY_OF_WEEK) - 1 // 0 = Sunday
      if (t > now && (a.days.isEmpty() || a.days.contains(dow))) return t
      cal.add(Calendar.DAY_OF_YEAR, 1)
    }
    return null
  }

  private fun firePending(ctx: Context, id: String): PendingIntent {
    val intent = Intent(ctx, AlarmReceiver::class.java).setAction(ACTION_FIRE).putExtra(EXTRA_ID, id)
    return PendingIntent.getBroadcast(
      ctx, id.hashCode(), intent,
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
    )
  }

  fun launchIntent(ctx: Context, id: String?): Intent {
    val intent = ctx.packageManager.getLaunchIntentForPackage(ctx.packageName) ?: Intent()
    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
    if (id != null) intent.putExtra(EXTRA_ID, id)
    return intent
  }

  fun canExact(ctx: Context): Boolean {
    val am = ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
    return Build.VERSION.SDK_INT < Build.VERSION_CODES.S || am.canScheduleExactAlarms()
  }

  fun schedule(ctx: Context, a: AlarmData) {
    val am = ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
    val pi = firePending(ctx, a.id)
    am.cancel(pi)
    val t = nextTime(a) ?: return
    if (canExact(ctx)) {
      val show = PendingIntent.getActivity(
        ctx, ("show" + a.id).hashCode(), launchIntent(ctx, null),
        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
      )
      am.setAlarmClock(AlarmManager.AlarmClockInfo(t, show), pi)
    } else {
      // Without the "Alarms & reminders" permission Android only allows a less exact alarm.
      am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, pi)
    }
  }

  fun cancel(ctx: Context, id: String) {
    val am = ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
    am.cancel(firePending(ctx, id))
  }

  /** Replace every alarm with this list (snoozes that are still waiting are kept). */
  fun setAll(ctx: Context, list: List<AlarmData>) {
    val old = AlarmStore.all(ctx)
    val keepIds = list.map { it.id }.toSet()
    old.forEach { o ->
      val baseId = o.id.removeSuffix(SNOOZE_SUFFIX)
      if (!keepIds.contains(baseId)) cancel(ctx, o.id)
    }
    val now = System.currentTimeMillis()
    val snoozes = old.filter {
      (it.id.endsWith(SNOOZE_SUFFIX) && keepIds.contains(it.id.removeSuffix(SNOOZE_SUFFIX))) ||
        (it.id.startsWith("test") && it.atMs > now && !keepIds.contains(it.id))
    }
    AlarmStore.saveAll(ctx, list + snoozes)
    list.forEach { if (it.enabled) schedule(ctx, it) else cancel(ctx, it.id) }
  }

  fun rescheduleAll(ctx: Context) {
    AlarmStore.all(ctx).forEach { schedule(ctx, it) }
  }

  fun snooze(ctx: Context, a: AlarmData, minutes: Int) {
    val baseId = a.id.removeSuffix(SNOOZE_SUFFIX)
    val s = a.copy(id = baseId + SNOOZE_SUFFIX, enabled = true, atMs = System.currentTimeMillis() + minutes * 60_000L)
    AlarmStore.upsert(ctx, s)
    schedule(ctx, s)
  }
}
