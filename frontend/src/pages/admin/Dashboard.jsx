import { useState, useEffect } from "react";
import EventsList from "./EventsList";
import BookingsList from "./BookingsList";
import "@/styles/dashboard.css";

export default function Dashboard() {
  const [view, setView] = useState(
    localStorage.getItem("adminDashboardTab") || "events",
  );

  useEffect(() => {
    localStorage.setItem("adminDashboardTab", view);
  }, [view]);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  return (
    <div className="dashboard">
      <div className="dashboard-wrapper">
        <header className="dashboard-header">
          <h1 className="dashboard-heading">Dashboard</h1>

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
              Bookings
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
