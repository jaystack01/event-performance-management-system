const bookingService = require("../services/bookingService");
const db = require("../config/db");

async function createBooking(req, res) {
  try {
    const performerId = req.user.id; // from JWT
    const { event_id, start_time, end_time } = req.body;

    const booking = await bookingService.bookSlot(
      performerId,
      event_id,
      start_time,
      end_time,
    );

    res.status(201).json({
      success: true,
      booking,
    });
  } catch (err) {
    if (err.code === "SLOT_CONFLICT") {
      return res.status(409).json({
        success: false,
        message: err.message,
      });
    }

    if (
      err.code === "INVALID_SLOT" ||
      err.code === "INVALID_DURATION" ||
      err.code === "MAX_SLOTS_EXCEEDED"
    ) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    if (err.code === "NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: err.message,
      });
    }

    // ---- Fallback
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

async function updateBookingStatus(req, res) {
  try {
    const { status, id } = req.body;

    if (!["accepted", "rejected"].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const [result] = await db.query(
      `UPDATE bookings 
       SET status = ? 
       WHERE id = ? AND status != 'accepted'`,
      [status, id],
    );

    if (result.affectedRows === 0) {
      return res
        .status(400)
        .json({ error: "Booking not found or already accepted" });
    }

    res.json({ success: true, message: `Booking ${status}` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

async function getAllBookings (req, res) {
  try {
    // Join bookings with users and events to get performer name & event name
    const [bookings] = await db.query(
      `SELECT b.id, b.event_id, e.name AS event_name, b.performer_id, u.name AS performer_name,
          b.slot_start, b.slot_end, b.status
        FROM bookings b
        JOIN users u ON b.performer_id = u.id
        JOIN events e ON b.event_id = e.id
        ORDER BY b.created_at DESC`,
    );

    res.json({ success: true, bookings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
};

async function getMyBookings(req, res) {
  try {
    const performerId = req.user.id;

    // Join bookings with users and events to get performer name & event name
    const [bookings] = await db.query(
      `SELECT b.id, b.event_id, e.name AS event_name, b.performer_id, u.name AS performer_name,
              b.slot_start, b.slot_end, b.status
       FROM bookings b
       JOIN users u ON b.performer_id = u.id
       JOIN events e ON b.event_id = e.id
       WHERE b.performer_id = ?
       ORDER BY b.created_at DESC`,
      [performerId],
    );

    res.json({ success: true, bookings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
};


module.exports = { createBooking, updateBookingStatus, getAllBookings, getMyBookings };
