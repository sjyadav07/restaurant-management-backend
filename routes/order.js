const express = require("express");
const router = express.Router();
const { authMiddleware } = require("../middleware/auth");
const {
  createOrder,
  getUserOrders,
  getOrderById,
  cancelOrder,
  trackOrder,
} = require("../controllers/orderController");

// All order routes require authentication
router.use(authMiddleware);

// Order management
router.post("/", createOrder);
router.get("/", getUserOrders);
router.get("/track/:id", trackOrder);
router.get("/:id", getOrderById);
router.put("/:id/cancel", cancelOrder);

module.exports = router;
