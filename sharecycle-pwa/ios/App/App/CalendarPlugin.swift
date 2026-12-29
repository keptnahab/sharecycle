import Capacitor
import EventKit

/// Adds the predicted days to the Apple calendar. Only ever writes: on iOS 17 and later the
/// app asks for write-only access and cannot see any existing entries.
@objc(CalendarPlugin)
public class CalendarPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "CalendarPlugin"
    public let jsName = "Calendar"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "add", returnType: CAPPluginReturnPromise)
    ]
    private let store = EKEventStore()

    /// events: [{title, start, end}] as "yyyy-MM-dd", end exclusive -> {added: Bool}
    @objc func add(_ call: CAPPluginCall) {
        guard let events = call.getArray("events") as? [[String: Any]] else {
            call.reject("events missing")
            return
        }
        let done: (Bool, Error?) -> Void = { [weak self] granted, _ in
            guard granted, let self = self else {
                call.resolve(["added": false])
                return
            }
            do {
                try self.save(events)
                call.resolve(["added": true])
            } catch {
                self.store.reset()
                call.reject(error.localizedDescription)
            }
        }
        if #available(iOS 17.0, *) {
            store.requestWriteOnlyAccessToEvents(completion: done)
        } else {
            store.requestAccess(to: .event, completion: done)
        }
    }

    private func save(_ events: [[String: Any]]) throws {
        let format = DateFormatter()
        format.calendar = Calendar(identifier: .gregorian)
        format.locale = Locale(identifier: "en_US_POSIX")
        format.dateFormat = "yyyy-MM-dd"
        format.isLenient = true // midnight does not exist everywhere on clock-change days
        for item in events {
            guard let title = item["title"] as? String,
                  let from = item["start"] as? String, let start = format.date(from: from),
                  let to = item["end"] as? String, let end = format.date(from: to),
                  let last = format.calendar.date(byAdding: .day, value: -1, to: end) else { continue }
            let event = EKEvent(eventStore: store)
            event.title = title
            event.isAllDay = true
            event.startDate = start
            event.endDate = max(start, last) // all-day events name their last day
            event.calendar = store.defaultCalendarForNewEvents
            try store.save(event, span: .thisEvent, commit: false)
        }
        try store.commit()
    }
}
