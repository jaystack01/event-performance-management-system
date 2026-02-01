const db = require("../config/db");

const ALLOWED_SLOT_DURATIONS = ["30", "60", "90"];

async function createEvent(eventData) {
  const {
    name,
    description,
    start_datetime,
    end_datetime,
    max_slots_per_day,
    max_slot_duration,
  } = eventData;

  // ---- Basic required validation
  if (
    !name ||
    !start_datetime ||
    !end_datetime ||
    max_slots_per_day == null ||
    max_slot_duration == null
  ) {
    throw new Error("Missing required fields");
  }

  // ---- Date validation
  const startDate = new Date(start_datetime);
  const endDate = new Date(end_datetime);

  if (isNaN(startDate) || isNaN(endDate)) {
    throw new Error("Invalid date format");
  }

  if (endDate <= startDate) {
    throw new Error("End time must be after start time");
  }

  // ---- Same-day constraint
  if (
    startDate.getFullYear() !== endDate.getFullYear() ||
    startDate.getMonth() !== endDate.getMonth() ||
    startDate.getDate() !== endDate.getDate()
  ) {
    throw new Error("Event start and end must be on the same day");
  }

  // ---- Slots per day validation
  const slotsPerDay = Number(max_slots_per_day);
  if (!Number.isInteger(slotsPerDay) || slotsPerDay <= 0) {
    throw new Error("max_slots_per_day must be a positive integer");
  }

  // ---- Slot duration ENUM validation
  const slotDuration = String(max_slot_duration);

  if (!ALLOWED_SLOT_DURATIONS.includes(slotDuration)) {
    throw new Error(
      `Invalid max_slot_duration. Allowed values: ${ALLOWED_SLOT_DURATIONS.join(", ")}`,
    );
  }

  // ---- Insert
  const [result] = await db.query(
    `INSERT INTO events 
      (name, description, start_datetime, end_datetime, max_slots_per_day, max_slot_duration)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      name,
      description || "",
      start_datetime,
      end_datetime,
      slotsPerDay,
      slotDuration, // ENUM-safe string
    ],
  );

  return {
    id: result.insertId,
    name,
    description: description || "",
    start_datetime,
    end_datetime,
    max_slots_per_day: slotsPerDay,
    max_slot_duration: slotDuration,
  };
}

async function updateEvent(eventId, eventData) {
  if (!eventId) {
    throw new Error("Event ID is required");
  }

  const {
    name,
    description,
    start_datetime,
    end_datetime,
    max_slots_per_day,
    max_slot_duration,
  } = eventData;

  // ---- Fetch existing event
  const [[existing]] = await db.query(`SELECT * FROM events WHERE id = ?`, [
    eventId,
  ]);

  if (!existing) {
    throw new Error("Event not found");
  }

  // ---- Merge fields (partial update support)
  const updatedEvent = {
    name: name ?? existing.name,
    description: description ?? existing.description,
    start_datetime: start_datetime ?? existing.start_datetime,
    end_datetime: end_datetime ?? existing.end_datetime,
    max_slots_per_day: max_slots_per_day ?? existing.max_slots_per_day,
    max_slot_duration: max_slot_duration ?? existing.max_slot_duration,
  };

  // ---- Date validation
  const startDate = new Date(updatedEvent.start_datetime);
  const endDate = new Date(updatedEvent.end_datetime);

  if (isNaN(startDate) || isNaN(endDate)) {
    throw new Error("Invalid date format");
  }

  if (endDate <= startDate) {
    throw new Error("End time must be after start time");
  }

  // ---- Same-day constraint
  if (
    startDate.getFullYear() !== endDate.getFullYear() ||
    startDate.getMonth() !== endDate.getMonth() ||
    startDate.getDate() !== endDate.getDate()
  ) {
    throw new Error("Event start and end must be on the same day");
  }

  // ---- Slots per day validation
  const slotsPerDay = Number(updatedEvent.max_slots_per_day);
  if (!Number.isInteger(slotsPerDay) || slotsPerDay <= 0) {
    throw new Error("max_slots_per_day must be a positive integer");
  }

  // ---- Slot duration ENUM validation
  const slotDuration = String(updatedEvent.max_slot_duration);
  if (!ALLOWED_SLOT_DURATIONS.includes(slotDuration)) {
    throw new Error(
      `Invalid max_slot_duration. Allowed values: ${ALLOWED_SLOT_DURATIONS.join(", ")}`,
    );
  }

  // ---- Update
  await db.query(
    `UPDATE events
     SET name = ?,
         description = ?,
         start_datetime = ?,
         end_datetime = ?,
         max_slots_per_day = ?,
         max_slot_duration = ?
     WHERE id = ?`,
    [
      updatedEvent.name,
      updatedEvent.description,
      updatedEvent.start_datetime,
      updatedEvent.end_datetime,
      slotsPerDay,
      slotDuration,
      eventId,
    ],
  );

  return {
    id: eventId,
    ...updatedEvent,
    max_slots_per_day: slotsPerDay,
    max_slot_duration: slotDuration,
  };
}


async function getAllEvents() {
  const [rows] = await db.query(
    "SELECT * FROM events ORDER BY created_at DESC",
  );
  return rows;
}

async function getEventBookingsCount(eventId) {
  const [rows] = await db.query(
    `
    SELECT COUNT(*) AS count
    FROM bookings
    WHERE event_id = ?
    `,
    [eventId],
  );

  return rows[0].count;
}

async function deleteEvent(eventId) {
  // Check event exists
  const [eventRows] = await db.query("SELECT id FROM events WHERE id = ?", [
    eventId,
  ]);

  if (eventRows.length === 0) {
    const err = new Error("Event not found");
    err.status = 404;
    throw err;
  }

  // Check bookings
  const [bookingRows] = await db.query(
    `
    SELECT COUNT(*) AS count
    FROM bookings
    WHERE event_id = ?
    `,
    [eventId],
  );

  if (bookingRows[0].count > 0) {
    const err = new Error("Cannot delete event with existing bookings");
    err.status = 409; // Conflict
    throw err;
  }

  // Safe delete
  await db.query("DELETE FROM events WHERE id = ?", [eventId]);

  return { success: true };
}


module.exports = { createEvent, updateEvent, getAllEvents, getEventBookingsCount, deleteEvent };
