const express = require("express");
const router = express.Router();
const { optionalAuth } = require("../middleware/auth");
const {
  getMenuItems,
  getMenuItemById,
  getCategories,
  getPopularItems,
  getRecommendations,
} = require("../controllers/menuController");

// Public routes
router.get("/", optionalAuth, getMenuItems);
router.get("/categories", getCategories);
router.get("/popular", getPopularItems);
router.get("/:id", getMenuItemById);

// Protected route for personalized recommendations
router.post("/recommendations", optionalAuth, getRecommendations);

module.exports = router;
