const Booking = require("../models/Booking");

// @desc    Create table booking
// @route   POST /api/bookings
// @access  Private
const createBooking = async (req, res) => {
  try {
    const { date, time, numberOfGuests, specialRequests } = req.body;

    // Check if table is available
    const existingBooking = await Booking.findOne({
      date: new Date(date),
      time,
      status: { $ne: "cancelled" },
    });

    if (existingBooking) {
      return res
        .status(400)
        .json({ message: "Table not available for selected time" });
    }

    const booking = await Booking.create({
      user: req.user.userId,
      date,
      time,
      numberOfGuests,
      tableNumber: Math.floor(Math.random() * 20) + 1, // Random table 1-20
      specialRequests,
    });

    const populatedBooking = await booking.populate("user", "name email phone");
    res.status(201).json(populatedBooking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user bookings
// @route   GET /api/bookings
// @access  Private
const getUserBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.userId }).sort(
      "-createdAt",
    );
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.user.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Access denied" });
    }

    booking.status = "cancelled";
    await booking.save();

    res.json({ message: "Booking cancelled successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Check availability
// @route   POST /api/bookings/check-availability
// @access  Public
const checkAvailability = async (req, res) => {
  try {
    const { date, time } = req.body;

    const existingBooking = await Booking.findOne({
      date: new Date(date),
      time,
      status: { $ne: "cancelled" },
    });

    res.json({ available: !existingBooking });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createBooking,
  getUserBookings,
  cancelBooking,
  checkAvailability,
};
