package expo.modules.tillyalarm

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import androidx.core.content.ContextCompat

class AlarmReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    val ctx = context.applicationContext
    when (intent.action) {
      AlarmScheduler.ACTION_FIRE -> {
        val id = intent.getStringExtra(AlarmScheduler.EXTRA_ID) ?: return
        val a = AlarmStore.get(ctx, id) ?: return
        if (!a.enabled) return
        // Work out what happens next time before ringing.
        when {
          a.id.endsWith(AlarmScheduler.SNOOZE_SUFFIX) -> AlarmStore.remove(ctx, a.id)
          a.days.isEmpty() -> {
            AlarmStore.upsert(ctx, a.copy(enabled = false))
            AlarmStore.addFiredOnce(ctx, a.id)
          }
          else -> AlarmScheduler.schedule(ctx, a)
        }
        val service = Intent(ctx, AlarmService::class.java).putExtra(AlarmScheduler.EXTRA_ID, id)
        AlarmStore.setRinging(ctx, a)
        ContextCompat.startForegroundService(ctx, service)
      }
      AlarmScheduler.ACTION_STOP -> stopRinging(ctx)
      AlarmScheduler.ACTION_SNOOZE -> snoozeRinging(ctx, 9)
      LockScreenCountdown.ACTION_REFRESH -> LockScreenCountdown.refresh(ctx)
      else -> {
        // Phone restarted, app updated or clock changed.
        AlarmScheduler.rescheduleAll(ctx)
        LockScreenCountdown.refresh(ctx)
      }
    }
  }

  companion object {
    fun stopRinging(ctx: Context) {
      AlarmStore.setRinging(ctx, null)
      ctx.stopService(Intent(ctx, AlarmService::class.java))
    }

    fun snoozeRinging(ctx: Context, minutes: Int) {
      val a = AlarmStore.ringing(ctx)
      stopRinging(ctx)
      if (a != null) AlarmScheduler.snooze(ctx, a, minutes)
    }
  }
}
