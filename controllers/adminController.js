const Order = require("../models/Order");
const User = require("../models/User");
const MenuItem = require("../models/MenuItem");
const Booking = require("../models/Booking");

// @desc    Get dashboard stats
// @route   GET /api/admin/stats
// @access  Private/Admin
const getDashboardStats = async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const totalUsers = await User.countDocuments({ role: "customer" });
    const totalMenuItems = await MenuItem.countDocuments();
    const totalBookings = await Booking.countDocuments();

    const completedOrders = await Order.find({ status: "delivered" });
    const totalRevenue = completedOrders.reduce(
      (sum, order) => sum + order.totalAmount,
      0,
    );

    const recentOrders = await Order.find()
      .populate("user", "name")
      .sort("-createdAt")
      .limit(5);

    res.json({
      totalOrders,
      totalUsers,
      totalMenuItems,
      totalBookings,
      totalRevenue,
      recentOrders,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all orders (Admin)
// @route   GET /api/admin/orders
// @access  Private/Admin
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email phone")
      .populate("items.menuItem")
      .sort("-createdAt");
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update order status (Admin)
// @route   PUT /api/admin/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: Date.now() },
      { new: true },
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Emit socket event for real-time update
    const io = req.app.get("io");
    io.to(`order_${order._id}`).emit("orderStatusUpdated", {
      orderId: order._id,
      status,
    });

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all users (Admin)
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get revenue analytics
// @route   GET /api/admin/analytics
// @access  Private/Admin
const getRevenueAnalytics = async (req, res) => {
  try {
    const { period = "week" } = req.query;
    let startDate;

    if (period === "week") {
      startDate = new Date();
      startDate.setDate(startDate.getDate() - 7);
    } else if (period === "month") {
      startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 1);
    } else {
      startDate = new Date();
      startDate.setFullYear(startDate.getFullYear() - 1);
    }

    const orders = await Order.find({
      createdAt: { $gte: startDate },
      status: "delivered",
    });

    const dailyRevenue = {};
    orders.forEach((order) => {
      const date = order.createdAt.toISOString().split("T")[0];
      dailyRevenue[date] = (dailyRevenue[date] || 0) + order.totalAmount;
    });

    res.json({
      dailyRevenue,
      totalRevenue: orders.reduce((sum, o) => sum + o.totalAmount, 0),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDashboardStats,
  getAllOrders,
  updateOrderStatus,
  getAllUsers,
  getRevenueAnalytics,
};
