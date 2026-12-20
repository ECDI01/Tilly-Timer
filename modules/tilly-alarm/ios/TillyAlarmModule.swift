import ExpoModulesCore

// iPhone alarms will use Apple's AlarmKit (iOS 26+) once the Apple Developer account exists.
// Until then these do nothing, so the app still builds and runs on iPhone.
public class TillyAlarmModule: Module {
  public func definition() -> ModuleDefinition {
    Name("TillyAlarm")
    Function("setAlarms") { (_: [[String: Any]]) in }
    Function("getRinging") { () -> [String: Any]? in nil }
    Function("getSnoozes") { () -> [[String: Any]] in [] }
    Function("stopRinging") {}
    Function("snoozeRinging") { (_: Int) in }
    Function("consumeFiredOnce") { () -> [String] in [] }
    Function("canScheduleExactAlarms") { true }
    Function("openExactAlarmSettings") {}
    Function("canUseFullScreenIntent") { true }
    Function("openFullScreenIntentSettings") {}
    Function("setShowWhenLocked") { (_: Bool) in }
    Function("previewSound") { (_: String) in }
    Function("stopPreview") {}
    Function("setLockScreenCountdown") { (_: [String: Any]?) in }
  }
}
