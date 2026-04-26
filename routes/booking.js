const express = require("express");
const router = express.Router();
const { authMiddleware } = require("../middleware/auth");
const {
  createBooking,
  getUserBookings,
  cancelBooking,
  checkAvailability,
} = require("../controllers/bookingController");

// Public route
router.post("/check-availability", checkAvailability);

// Protected routes
router.use(authMiddleware);
router.post("/", createBooking);
router.get("/", getUserBookings);
router.put("/:id/cancel", cancelBooking);

module.exports = router;
