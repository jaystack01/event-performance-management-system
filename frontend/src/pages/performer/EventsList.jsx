import { useState, useEffect, useMemo } from "react";
import api from "@/api/client";
import "@/styles/events.css";

export default function PerformerEventsList() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [search, setSearch] = useState("");

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await api.get("/events");
      setEvents(res.data.events);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const filteredEvents = useMemo(() => {
    return events.filter((e) =>
      e.name.toLowerCase().includes(search.toLowerCase()),
    );
  }, [events, search]);

  return (
    <div className="event-page">
      <div className="event-toolbar">
        <input
          type="text"
          placeholder="Search events..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="event-search"
        />
      </div>

      {loading ? (
        <div className="event-empty">Loading events…</div>
      ) : !filteredEvents.length ? (
        <div className="event-empty">No events found</div>
      ) : (
        <div className="event-list">
          {filteredEvents.map((event) => (
            <div key={event.id} className="event-card">
              <div className="event-header">
                <h3 className="event-title">{event.name}</h3>
                <span className="event-date">
                  {new Date(event.start_datetime).toDateString()}
                </span>
              </div>

              <p className="event-description">{event.description}</p>

              <div className="event-footer">
                <div className="event-meta">
                  <span className="event-time">
                    🕒 {new Date(event.start_datetime).toLocaleTimeString()} –{" "}
                    {new Date(event.end_datetime).toLocaleTimeString()}
                  </span>

                  <div className="event-limits">
                    <span>
                      Max slots/day: <strong>{event.max_slots_per_day}</strong>
                    </span>
                    <span>
                      Duration: <strong>{event.max_slot_duration} min</strong>
                    </span>
                  </div>
                </div>

                <button
                  className="book-button"
                  onClick={() => setSelectedEvent(event)}
                >
                  Book Slot
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedEvent && (
        <CreateBookingModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onCreated={fetchEvents}
        />
      )}
    </div>
  );
}

function CreateBookingModal({ event, onClose, onCreated }) {
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!startTime || !endTime)
      return setError("Please fill both start and end times");
    if (endTime <= startTime)
      return setError("End time must be after start time");

    const [sh, sm] = startTime.split(":").map(Number);
    const [eh, em] = endTime.split(":").map(Number);
    const duration = eh * 60 + em - (sh * 60 + sm);

    if (duration > Number(event.max_slot_duration))
      return setError(`Slot cannot exceed ${event.max_slot_duration} minutes`);

    const start_datetime = `${event.start_datetime.slice(0, 10)}T${startTime}:00`;
    const end_datetime = `${event.start_datetime.slice(0, 10)}T${endTime}:00`;

    try {
      setSubmitting(true);
      await api.post("/bookings", {
        event_id: event.id,
        start_time: start_datetime,
        end_time: end_datetime,
      });
      onClose();
      onCreated();
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <h2>Book Slot for {event.name}</h2>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label>Start Time</label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>End Time</label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
            />
          </div>
          {error && <div className="form-error">{error}</div>}
          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? "Booking…" : "Book Slot"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
