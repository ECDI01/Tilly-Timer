package expo.modules.tillyalarm

import android.app.NotificationManager
import android.content.Context
import android.content.Intent
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.net.Uri
import android.os.Build
import android.provider.Settings
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class TillyAlarmModule : Module() {
  private var preview: MediaPlayer? = null

  private val context: Context
    get() = appContext.reactContext?.applicationContext ?: throw IllegalStateException("No context")

  override fun definition() = ModuleDefinition {
    Name("TillyAlarm")

    /** Replace all alarms. Each: { id, hour, minute, days: number[], label, sound, snooze, enabled } */
    Function("setAlarms") { alarms: List<Map<String, Any?>> ->
      AlarmScheduler.setAll(context, alarms.map { AlarmData.fromMap(it) })
    }

    /** The alarm that is ringing right now, if any. */
    Function("getRinging") {
      val a = AlarmStore.ringing(context) ?: return@Function null
      mapOf(
        "id" to a.id.removeSuffix(AlarmScheduler.SNOOZE_SUFFIX),
        "hour" to a.hour, "minute" to a.minute, "label" to a.label,
        "sound" to a.sound, "snooze" to a.snooze
      )
    }

    /** Snoozed alarms still waiting to ring: [{ id, atMs }]. */
    Function("getSnoozes") {
      val now = System.currentTimeMillis()
      AlarmStore.all(context)
        .filter { it.id.endsWith(AlarmScheduler.SNOOZE_SUFFIX) && it.atMs > now }
        .map { mapOf("id" to it.id.removeSuffix(AlarmScheduler.SNOOZE_SUFFIX), "atMs" to it.atMs.toDouble()) }
    }

    Function("stopRinging") { AlarmReceiver.stopRinging(context) }

    Function("snoozeRinging") { minutes: Int -> AlarmReceiver.snoozeRinging(context, minutes) }

    /** One-time alarms that have rung since last asked (so the app can switch them off). */
    Function("consumeFiredOnce") { AlarmStore.consumeFiredOnce(context) }

    Function("canScheduleExactAlarms") { AlarmScheduler.canExact(context) }

    Function("openExactAlarmSettings") {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        val i = Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:" + context.packageName))
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(i)
      }
    }

    Function("canUseFullScreenIntent") {
      if (Build.VERSION.SDK_INT >= 34) {
        (context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager).canUseFullScreenIntent()
      } else true
    }

    Function("openFullScreenIntentSettings") {
      if (Build.VERSION.SDK_INT >= 34) {
        val i = Intent(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT, Uri.parse("package:" + context.packageName))
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(i)
      }
    }

    /** Let the ringing screen show over the lock screen and wake the display. */
    Function("setShowWhenLocked") { enabled: Boolean ->
      val activity = appContext.currentActivity ?: return@Function
      activity.runOnUiThread {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
          activity.setShowWhenLocked(enabled)
          activity.setTurnScreenOn(enabled)
        }
      }
    }

    /** Play a sound once so people can hear it before choosing. */
    Function("previewSound") { sound: String ->
      stopPreview()
      try {
        val uri = if (sound.startsWith("file:") || sound.startsWith("content:")) Uri.parse(sound) else {
          val res = context.resources.getIdentifier(sound, "raw", context.packageName)
          if (res == 0) return@Function
          Uri.parse("android.resource://${context.packageName}/$res")
        }
        preview = MediaPlayer().apply {
          setAudioAttributes(AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build())
          setDataSource(context, uri)
          setOnCompletionListener { stopPreview() }
          prepare()
          start()
        }
      } catch (e: Exception) {
        stopPreview()
      }
    }

    Function("stopPreview") { stopPreview() }

    /** Pro: show this countdown on the lock screen (null removes it). */
    Function("setLockScreenCountdown") { data: Map<String, Any?>? ->
      LockScreenCountdown.set(context, data)
    }

    OnDestroy { stopPreview() }
  }

  private fun stopPreview() {
    try { preview?.stop() } catch (_: Exception) {}
    preview?.release()
    preview = null
  }
}
