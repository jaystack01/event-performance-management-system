import { useEffect, useState } from "react";
import api from "@/api/client";

const ALLOWED_SLOT_DURATIONS = ["30", "60", "90"];

export default function EventModal({ event, onClose, onSuccess }) {
  const isEdit = Boolean(event);

  const [form, setForm] = useState({
    name: "",
    description: "",
    date: "",
    startTime: "",
    endTime: "",
    max_slots_per_day: "",
    max_slot_duration: "",
  });

  const [hasBookings, setHasBookings] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // ---- Prefill + bookings check
  useEffect(() => {
    if (!event) return;

    const start = new Date(event.start_datetime);
    const end = new Date(event.end_datetime);

    setForm({
      name: event.name,
      description: event.description || "",
      date: start.toISOString().slice(0, 10),
      startTime: start.toTimeString().slice(0, 5),
      endTime: end.toTimeString().slice(0, 5),
      max_slots_per_day: event.max_slots_per_day,
      max_slot_duration: String(event.max_slot_duration),
    });

    api
      .get(`/events/admin/${event.id}/bookings/count`)
      .then((res) => setHasBookings(res.data.count > 0))
      .catch(() => setHasBookings(false));
  }, [event]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const {
      name,
      date,
      startTime,
      endTime,
      max_slots_per_day,
      max_slot_duration,
    } = form;

    if (!name || !date || !startTime || !endTime)
      return "Missing required fields";

    const start = new Date(`${date}T${startTime}:00`);
    const end = new Date(`${date}T${endTime}:00`);

    if (isNaN(start) || isNaN(end)) return "Invalid date/time";

    if (end <= start) return "End time must be after start time";

    if (
      start.getFullYear() !== end.getFullYear() ||
      start.getMonth() !== end.getMonth() ||
      start.getDate() !== end.getDate()
    )
      return "Event must start and end on the same day";

    if (!Number.isInteger(Number(max_slots_per_day)) || max_slots_per_day <= 0)
      return "Max slots per day must be a positive integer";

    if (!ALLOWED_SLOT_DURATIONS.includes(String(max_slot_duration)))
      return `Slot duration must be one of ${ALLOWED_SLOT_DURATIONS.join(", ")}`;

    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const validationError = validate();
    if (validationError) return setError(validationError);

    const payload = {
      name: form.name,
      description: form.description,
      start_datetime: `${form.date}T${form.startTime}:00`,
      end_datetime: `${form.date}T${form.endTime}:00`,
      max_slots_per_day: Number(form.max_slots_per_day),
      max_slot_duration: String(form.max_slot_duration),
    };

    try {
      setSubmitting(true);

      if (isEdit) {
        await api.put(`/events/admin/${event.id}`, payload);
      } else {
        await api.post("/events/admin", payload);
      }

      onClose();
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <h2>{isEdit ? "Edit Event" : "Create Event"}</h2>

        {hasBookings && (
          <div className="info-box">
            ⚠️ This event already has bookings. Time and slot rules cannot be
            changed.
          </div>
        )}

        <form onSubmit={handleSubmit} className="modal-form">
          <input
            name="name"
            placeholder="Event name"
            value={form.name}
            onChange={handleChange}
          />

          <textarea
            name="description"
            placeholder="Description (optional)"
            value={form.description}
            onChange={handleChange}
          />

          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            disabled={hasBookings}
          />

          <div className="time-row">
            <input
              type="time"
              name="startTime"
              value={form.startTime}
              onChange={handleChange}
              disabled={hasBookings}
            />
            <input
              type="time"
              name="endTime"
              value={form.endTime}
              onChange={handleChange}
              disabled={hasBookings}
            />
          </div>

          <input
            type="number"
            name="max_slots_per_day"
            placeholder="Max slots per day"
            value={form.max_slots_per_day}
            onChange={handleChange}
            disabled={hasBookings}
          />

          <select
            name="max_slot_duration"
            value={form.max_slot_duration}
            onChange={handleChange}
            disabled={hasBookings}
          >
            <option value="">Select slot duration</option>
            {ALLOWED_SLOT_DURATIONS.map((d) => (
              <option key={d} value={d}>
                {d} minutes
              </option>
            ))}
          </select>

          {error && <div className="form-error">{error}</div>}

          <div className="modal-actions">
            <button type="button" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" disabled={submitting}>
              {submitting
                ? isEdit
                  ? "Updating…"
                  : "Creating…"
                : isEdit
                  ? "Update Event"
                  : "Create Event"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
