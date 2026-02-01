import { useState, useEffect, useMemo } from "react";
import api from "@/api/client";
import "@/styles/events.css";
import EventModal from "@/components/EventModal";

export default function AdminEventsList() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [search, setSearch] = useState("");

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await api.get("/events/admin");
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

  const handleDelete = async (eventId) => {
    if (!confirm("Delete this event permanently?")) return;

    try {
      await api.delete(`/events/admin/${eventId}`);
      fetchEvents();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete event");
    }
  };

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

        <button
          className="event-create-btn"
          onClick={() => {
            setSelectedEvent(null);
            setShowModal(true);
          }}
        >
          + Create Event
        </button>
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
                  <span>
                    🕒 {new Date(event.start_datetime).toLocaleTimeString()} –{" "}
                    {new Date(event.end_datetime).toLocaleTimeString()}
                  </span>
                  <span>
                    Slots/day: <strong>{event.max_slots_per_day}</strong>
                  </span>
                  <span>
                    Duration: <strong>{event.max_slot_duration} min</strong>
                  </span>
                </div>

                <div className="event-actions">
                  <button
                    onClick={() => {
                      setSelectedEvent(event);
                      setShowModal(true);
                    }}
                    className="btn btn-primary"
                  >
                    Edit
                  </button>

                  <button
                    className="btn btn-danger"
                    onClick={() => handleDelete(event.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <EventModal
          event={selectedEvent}
          onClose={() => setShowModal(false)}
          onSuccess={fetchEvents}
        />
      )}
    </div>
  );
}
