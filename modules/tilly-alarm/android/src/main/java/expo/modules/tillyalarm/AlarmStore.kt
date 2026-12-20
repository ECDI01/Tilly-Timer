package expo.modules.tillyalarm

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject

/** One alarm as saved on the phone. days: 0 = Sunday ... 6 = Saturday; empty = ring once. */
data class AlarmData(
  val id: String,
  val hour: Int,
  val minute: Int,
  val days: List<Int>,
  val label: String,
  val sound: String,
  val snooze: Boolean,
  val enabled: Boolean,
  /** Only for snoozed alarms: the exact time to ring. */
  val atMs: Long = 0L
) {
  fun toJson(): JSONObject = JSONObject().apply {
    put("id", id); put("hour", hour); put("minute", minute)
    put("days", JSONArray(days)); put("label", label); put("sound", sound)
    put("snooze", snooze); put("enabled", enabled); put("atMs", atMs)
  }

  companion object {
    fun fromJson(o: JSONObject): AlarmData {
      val arr = o.optJSONArray("days") ?: JSONArray()
      val days = (0 until arr.length()).map { arr.getInt(it) }
      return AlarmData(
        id = o.getString("id"),
        hour = o.optInt("hour"),
        minute = o.optInt("minute"),
        days = days,
        label = o.optString("label", "Alarm"),
        sound = o.optString("sound", "alarm_sunrise"),
        snooze = o.optBoolean("snooze", true),
        enabled = o.optBoolean("enabled", true),
        atMs = o.optLong("atMs", 0L)
      )
    }

    fun fromMap(m: Map<String, Any?>): AlarmData {
      val days = (m["days"] as? List<*>)?.mapNotNull { (it as? Number)?.toInt() } ?: emptyList()
      return AlarmData(
        id = m["id"].toString(),
        hour = (m["hour"] as? Number)?.toInt() ?: 7,
        minute = (m["minute"] as? Number)?.toInt() ?: 0,
        days = days,
        label = (m["label"] as? String) ?: "Alarm",
        sound = (m["sound"] as? String) ?: "alarm_sunrise",
        snooze = (m["snooze"] as? Boolean) ?: true,
        enabled = (m["enabled"] as? Boolean) ?: true,
        atMs = (m["atMs"] as? Number)?.toLong() ?: 0L
      )
    }
  }
}

object AlarmStore {
  private const val PREFS = "tilly_alarm_store"
  private const val KEY_ALARMS = "alarms"
  private const val KEY_RINGING = "ringing"
  private const val KEY_FIRED_ONCE = "fired_once"

  private fun prefs(ctx: Context) = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

  fun all(ctx: Context): List<AlarmData> {
    val raw = prefs(ctx).getString(KEY_ALARMS, "[]") ?: "[]"
    return try {
      val arr = JSONArray(raw)
      (0 until arr.length()).map { AlarmData.fromJson(arr.getJSONObject(it)) }
    } catch (e: Exception) {
      emptyList()
    }
  }

  fun saveAll(ctx: Context, list: List<AlarmData>) {
    val arr = JSONArray()
    list.forEach { arr.put(it.toJson()) }
    prefs(ctx).edit().putString(KEY_ALARMS, arr.toString()).apply()
  }

  fun get(ctx: Context, id: String): AlarmData? = all(ctx).find { it.id == id }

  fun upsert(ctx: Context, a: AlarmData) {
    saveAll(ctx, all(ctx).filter { it.id != a.id } + a)
  }

  fun remove(ctx: Context, id: String) {
    saveAll(ctx, all(ctx).filter { it.id != id })
  }

  fun setRinging(ctx: Context, a: AlarmData?) {
    prefs(ctx).edit().apply {
      if (a == null) remove(KEY_RINGING) else putString(KEY_RINGING, a.toJson().toString())
    }.apply()
  }

  fun ringing(ctx: Context): AlarmData? {
    val raw = prefs(ctx).getString(KEY_RINGING, null) ?: return null
    return try { AlarmData.fromJson(JSONObject(raw)) } catch (e: Exception) { null }
  }

  fun addFiredOnce(ctx: Context, id: String) {
    val set = prefs(ctx).getStringSet(KEY_FIRED_ONCE, emptySet())!!.toMutableSet()
    set.add(id)
    prefs(ctx).edit().putStringSet(KEY_FIRED_ONCE, set).apply()
  }

  fun consumeFiredOnce(ctx: Context): List<String> {
    val set = prefs(ctx).getStringSet(KEY_FIRED_ONCE, emptySet())!!.toList()
    prefs(ctx).edit().remove(KEY_FIRED_ONCE).apply()
    return set
  }
}
