import { useState, useEffect } from "react";
import EventsList from "./EventsList";
import BookingsList from "./BookingsList";
import "@/styles/dashboard.css";

export default function PerformerDashboard() {
  const [view, setView] = useState(
    localStorage.getItem("performerDashboardTab") || "events",
  );
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    localStorage.setItem("performerDashboardTab", view);
  }, [view]);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  return (
    <div className="dashboard">
      <div className="dashboard-wrapper">
        <header className="dashboard-header">
          <h1 className="dashboard-heading">Welcome, {user?.name || "Performer"}!</h1>

          <div className="dashboard-actions">
            <button
              className={`action-button ${view === "events" ? "is-active" : ""}`}
              onClick={() => setView("events")}
            >
              Events
            </button>

            <button
              className={`action-button ${view === "bookings" ? "is-active" : ""}`}
              onClick={() => setView("bookings")}
            >
              My Bookings
            </button>

            <button className="action-button logout" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </header>

        <main className="dashboard-content">
          {view === "events" && <EventsList />}
          {view === "bookings" && <BookingsList />}
        </main>
      </div>
    </div>
  );
}
