package expo.modules.tillyalarm

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.media.RingtoneManager
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import androidx.core.app.NotificationCompat
import androidx.core.app.ServiceCompat

/** Plays the alarm sound on a loop and shows the full-screen alarm until stopped or snoozed. */
class AlarmService : Service() {
  private var player: MediaPlayer? = null
  private var vibrator: Vibrator? = null
  private var wakeLock: PowerManager.WakeLock? = null
  private val handler = Handler(Looper.getMainLooper())

  override fun onBind(intent: Intent?): IBinder? = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    val id = intent?.getStringExtra(AlarmScheduler.EXTRA_ID)
    val a = (if (id != null) AlarmStore.get(this, id) else null) ?: AlarmStore.ringing(this)
    if (a == null) {
      stopSelf()
      return START_NOT_STICKY
    }
    AlarmStore.setRinging(this, a)

    val notification = buildNotification(a)
    val type = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK else 0
    ServiceCompat.startForeground(this, NOTIFICATION_ID, notification, type)

    val pm = getSystemService(Context.POWER_SERVICE) as PowerManager
    wakeLock?.release()
    wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "tilly:alarm").apply { acquire(10 * 60_000L) }

    startSound(a.sound)
    startVibration()

    // Stop by itself after 10 minutes so it can't ring all day.
    handler.removeCallbacksAndMessages(null)
    handler.postDelayed({ AlarmReceiver.stopRinging(applicationContext) }, 10 * 60_000L)

    // Open the ringing screen straight away if the phone is unlocked.
    try { startActivity(AlarmScheduler.launchIntent(this, a.id)) } catch (_: Exception) {}
    return START_NOT_STICKY
  }

  private fun buildNotification(a: AlarmData): Notification {
    val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      val ch = NotificationChannel(CHANNEL_ID, "Alarms", NotificationManager.IMPORTANCE_HIGH).apply {
        description = "Alarm clock alarms"
        setSound(null, null)
        enableVibration(false)
        lockscreenVisibility = Notification.VISIBILITY_PUBLIC
        setBypassDnd(true)
      }
      nm.createNotificationChannel(ch)
    }
    val flags = PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
    val open = PendingIntent.getActivity(this, 7001, AlarmScheduler.launchIntent(this, a.id), flags)
    val stop = PendingIntent.getBroadcast(
      this, 7002, Intent(this, AlarmReceiver::class.java).setAction(AlarmScheduler.ACTION_STOP), flags
    )
    val snooze = PendingIntent.getBroadcast(
      this, 7003, Intent(this, AlarmReceiver::class.java).setAction(AlarmScheduler.ACTION_SNOOZE), flags
    )
    var icon = resources.getIdentifier("notification_icon", "drawable", packageName)
    if (icon == 0) icon = applicationInfo.icon
    val time = String.format("%d:%02d %s", if (a.hour % 12 == 0) 12 else a.hour % 12, a.minute, if (a.hour >= 12) "pm" else "am")
    val b = NotificationCompat.Builder(this, CHANNEL_ID)
      .setSmallIcon(icon)
      .setContentTitle(if (a.label.isBlank()) "Alarm" else a.label)
      .setContentText(time)
      .setCategory(NotificationCompat.CATEGORY_ALARM)
      .setPriority(NotificationCompat.PRIORITY_MAX)
      .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
      .setOngoing(true)
      .setAutoCancel(false)
      .setContentIntent(open)
      .setFullScreenIntent(open, true)
    if (a.snooze) b.addAction(0, "Snooze 9 min", snooze)
    b.addAction(0, "Stop", stop)
    return b.build()
  }

  private fun soundUri(sound: String): Uri {
    if (sound.startsWith("file:") || sound.startsWith("content:")) return Uri.parse(sound)
    val res = resources.getIdentifier(sound, "raw", packageName)
    if (res != 0) return Uri.parse("android.resource://$packageName/$res")
    return RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM)
  }

  private fun startSound(sound: String) {
    stopSound()
    val attrs = AudioAttributes.Builder()
      .setUsage(AudioAttributes.USAGE_ALARM)
      .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
      .build()
    fun tryPlay(uri: Uri): Boolean = try {
      player = MediaPlayer().apply {
        setAudioAttributes(attrs)
        setDataSource(this@AlarmService, uri)
        isLooping = true
        prepare()
        start()
      }
      true
    } catch (e: Exception) {
      player?.release(); player = null; false
    }
    if (!tryPlay(soundUri(sound))) tryPlay(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM))
  }

  private fun stopSound() {
    try { player?.stop() } catch (_: Exception) {}
    player?.release()
    player = null
  }

  private fun startVibration() {
    vibrator = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
      (getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as VibratorManager).defaultVibrator
    } else {
      @Suppress("DEPRECATION")
      getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
    }
    val pattern = longArrayOf(0, 600, 600)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      vibrator?.vibrate(VibrationEffect.createWaveform(pattern, 0))
    } else {
      @Suppress("DEPRECATION")
      vibrator?.vibrate(pattern, 0)
    }
  }

  override fun onDestroy() {
    handler.removeCallbacksAndMessages(null)
    stopSound()
    vibrator?.cancel()
    wakeLock?.let { if (it.isHeld) it.release() }
    ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE)
    super.onDestroy()
  }

  companion object {
    const val CHANNEL_ID = "tilly_alarm_ringing"
    const val NOTIFICATION_ID = 4471
  }
}
