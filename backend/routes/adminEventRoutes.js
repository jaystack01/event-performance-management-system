const express = require("express");
const router = express.Router();
const eventController = require("../controllers/eventController");
const { verifyToken, authorizeRoles } = require("../middleware/authMiddleware");

// Protect routes: only admin can access
router.use(verifyToken, authorizeRoles("admin"));

router.post("/", eventController.createEvent);
router.get("/", eventController.getEvents);
router.put("/:id", eventController.updateEvent);
router.get("/:id/bookings/count", eventController.getBookingsCount);
router.delete("/:id", eventController.deleteEvent);

module.exports = router;
