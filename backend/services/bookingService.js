const db = require("../config/db");

async function bookSlot(performerId, eventId, slotStart, slotEnd) {
  const conn = await db.getConnection();

  try {
    await conn.beginTransaction();

    // Fetch event
    const [eventRows] = await conn.query("SELECT * FROM events WHERE id = ?", [
      eventId,
    ]);

    if (eventRows.length === 0) {
      const err = new Error("Event not found");
      err.code = "NOT_FOUND";
      throw err;
    }

    const event = eventRows[0];

    const start = new Date(slotStart);
    const end = new Date(slotEnd);

    // Slot must be within event
    const eventStart = new Date(event.start_datetime);
    const eventEnd = new Date(event.end_datetime);

    if (start < eventStart || end > eventEnd) {
      const err = new Error("Slot must be within event start and end time");
      err.code = "INVALID_SLOT";
      throw err;
    }

    // Duration check
    const durationMinutes = (end - start) / (1000 * 60);
    if (durationMinutes > parseInt(event.max_slot_duration)) {
      const err = new Error(
        `Slot duration cannot exceed ${event.max_slot_duration} minutes`,
      );
      err.code = "INVALID_DURATION";
      throw err;
    }

    // Max slots per day
    const [slotsRows] = await conn.query(
      `
      SELECT COUNT(*) AS count
      FROM bookings
      WHERE performer_id = ?
        AND event_id = ?
        AND DATE(slot_start) = ?
      `,
      [performerId, eventId, start.toISOString().split("T")[0]],
    );

    if (slotsRows[0].count >= event.max_slots_per_day) {
      const err = new Error("Maximum slots per day exceeded for this event");
      err.code = "MAX_SLOTS_EXCEEDED";
      throw err;
    }

    // ---- Concurrency-safe overlap check
    const [existingSlots] = await conn.query(
      `
      SELECT slot_start, slot_end
      FROM bookings
      WHERE event_id = ?
        AND status != 'rejected'
      FOR UPDATE
      `,
      [eventId],
    );

    for (const b of existingSlots) {
      const existingStart = new Date(b.slot_start);
      const existingEnd = new Date(b.slot_end);

      if (start < existingEnd && end > existingStart) {
        const err = new Error("This slot overlaps with another performer");
        err.code = "SLOT_CONFLICT";
        throw err;
      }
    }

    // ---- Insert booking
    const [result] = await conn.query(
      `
      INSERT INTO bookings (event_id, performer_id, slot_start, slot_end)
      VALUES (?, ?, ?, ?)
      `,
      [eventId, performerId, slotStart, slotEnd],
    );

    await conn.commit();

    return {
      id: result.insertId,
      event_id: eventId,
      performer_id: performerId,
      slot_start: slotStart,
      slot_end: slotEnd,
      status: "pending",
    };
  } catch (err) {
    await conn.rollback();

    // ---- Normalize MySQL concurrency errors
    if (
      err.code === "ER_LOCK_DEADLOCK" ||
      err.code === "ER_LOCK_WAIT_TIMEOUT"
    ) {
      const conflictErr = new Error(
        "This slot was just booked by another performer. Please choose a different time.",
      );
      conflictErr.code = "SLOT_CONFLICT";
      throw conflictErr;
    }

    throw err;
  } finally {
    conn.release();
  }
}

module.exports = {
  bookSlot,
};
