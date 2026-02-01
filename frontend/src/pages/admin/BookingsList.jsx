import { useEffect, useState } from "react";
import api from "@/api/client";
import "@/styles/bookings-list.css";

export default function AdminBookingsList() {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState("all");

  // Filtered bookings
  const filteredBookings = bookings.filter((b) =>
    filter === "all" ? true : b.status === filter,
  );

  const fetchBookings = async () => {
    try {
      const res = await api.get("/bookings/admin");
      setBookings(res.data.bookings || []);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    Promise.resolve().then(fetchBookings);
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      await api.patch("/bookings/admin/status", { id, status });
      fetchBookings();
    } catch (error) {
      console.error(error);
    }
  };

  if (!bookings.length) {
    return <div className="booking-empty">No bookings found</div>;
  }

  return (
    <>
      <div className="booking-list">
        <div className="booking-filters">
          {["all", "pending", "accepted", "rejected"].map((s) => (
            <button
              key={s}
              className={`filter-btn ${filter === s ? "active" : ""}`}
              onClick={() => setFilter(s)}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
        {filteredBookings.map((booking) => (
          <div key={booking.id} className="booking-card">
            <div className="booking-left">
              <h3 className="booking-title">{booking.event_name}</h3>
              <div className="booking-meta">
                <span className="booking-performer">
                  {booking.performer_name}
                </span>
                <span className="booking-time">
                  {new Date(booking.slot_start).toLocaleDateString()}{" "}
                  {new Date(booking.slot_start).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}{" "}
                  –{" "}
                  {new Date(booking.slot_end).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            </div>

            <div className="booking-right">
              <span className={`booking-status status-${booking.status}`}>
                {booking.status}
              </span>

              {booking.status === "pending" && (
                <div className="booking-actions">
                  <button
                    className="booking-action accept"
                    onClick={() => handleStatusChange(booking.id, "accepted")}
                  >
                    Accept
                  </button>
                  <button
                    className="booking-action reject"
                    onClick={() => handleStatusChange(booking.id, "rejected")}
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {!filteredBookings.length && (
          <div className="booking-empty">No bookings found.</div>
        )}
      </div>
    </>
  );
}
