const express = require("express");
const router = express.Router();
const { updateBookingStatus, getAllBookings } = require("../controllers/bookingController");
const { verifyToken, authorizeRoles } = require("../middleware/authMiddleware");

router.use(verifyToken, authorizeRoles("admin"));

router.patch("/status", updateBookingStatus);
router.get("/", getAllBookings);

module.exports = router;
