const express = require("express");
const router = express.Router();
const { createBooking, getMyBookings} = require("../controllers/bookingController");
const { verifyToken, authorizeRoles } = require("../middleware/authMiddleware");

// Only performers can book
router.use(verifyToken, authorizeRoles("performer"));

router.post("/", createBooking);
router.get("/me", getMyBookings);

module.exports = router;
