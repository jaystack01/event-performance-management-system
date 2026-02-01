require("dotenv").config({
    quiet: true,
});
const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const adminEventRoutes = require("./routes/adminEventRoutes");
const adminBookingRoutes = require("./routes/adminBookingRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const eventsRoutes = require("./routes/eventsRoutes");

const app = express();

// Middleware
app.use(express.json());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// Routes
app.get("/", (req, res) => {
  res.send("Backend is running !!");
});
app.use("/api/auth", authRoutes);
app.use("/api/events/admin", adminEventRoutes);
app.use("/api/bookings/admin", adminBookingRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/events", eventsRoutes);

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Something went wrong!' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});