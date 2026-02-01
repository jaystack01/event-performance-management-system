const express = require("express");
const router = express.Router();
const { getEvents } = require("../controllers/eventController");
const { verifyToken, authorizeRoles } = require("../middleware/authMiddleware");

// Only performers can access these routes
router.use(verifyToken, authorizeRoles("performer"));

router.get("/", getEvents);

module.exports = router;
