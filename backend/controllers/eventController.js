const eventService = require("../services/eventService");

async function createEvent(req, res) {
  try {
    const eventData = req.body;
    const event = await eventService.createEvent(eventData);
    res.status(201).json({ success: true, event });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
}

async function getEvents(req, res) {
  try {
    const events = await eventService.getAllEvents();
    res.json({ success: true, events });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

async function updateEvent(req, res) {
  try {
    const eventId = req.params.id;
    const eventData = req.body;
    const event = await eventService.updateEvent(eventId, eventData);
    res.json({ success: true, event });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
}

async function getBookingsCount(req, res) {
  try {
    const count = await eventService.getEventBookingsCount(req.params.id);
    res.json({ count });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function deleteEvent(req, res) {
  try {
    await eventService.deleteEvent(req.params.id);
    res.status(204).send();
  } catch (err) {
    res.status(err.status || 500).json({
      message: err.message,
    });
  }
}


module.exports = {
  createEvent,
  getEvents,
  updateEvent,
  getBookingsCount,
  deleteEvent,
};