const express = require("express");
const router = express.Router();
const MenuItem = require("../models/MenuItem");
const Order = require("../models/Order");
const Booking = require("../models/Booking");

// ================= HELPERS =================

const getSeason = () => {
  const m = new Date().getMonth();

  if (m >= 2 && m <= 4) return { name: "summer", emoji: "☀️" };
  if (m >= 5 && m <= 8) return { name: "monsoon", emoji: "🌧️" };
  if (m >= 9 && m <= 10) return { name: "autumn", emoji: "🍂" };

  return { name: "winter", emoji: "❄️" };
};

const formatItems = (items) =>
  items
    .slice(0, 5)
    .map(
      (i) => `${i.isVeg ? "🟢" : "🔴"} ${i.name} - ₹${i.price} ⭐${i.rating}`,
    )
    .join("\n");

// Cache menu per request (avoid multiple DB calls)
const loadMenu = async () => {
  return await MenuItem.find({ isAvailable: true });
};

// intent checker (clean & scalable)
const detectIntent = (q) => {
  if (/season|weather|special|recommend/.test(q)) return "SEASON";

  if (/restaurant|timing|location|address/.test(q)) return "INFO";

  if (/order status|track/.test(q)) return "ORDER";

  if (/booking|reservation|table/.test(q)) return "BOOKING";

  if (/under|below|less/.test(q)) return "BUDGET";

  if (/veg|vegetarian/.test(q)) return "VEG";

  if (/non veg|chicken|mutton/.test(q)) return "NONVEG";

  if (/spicy|hot|teekha/.test(q)) return "SPICY";

  if (/dessert|sweet|ice cream/.test(q)) return "DESSERT";

  if (/drink|juice|lassi|beverage/.test(q)) return "DRINK";

  if (/popular|best|top/.test(q)) return "POPULAR";

  return "SEARCH";
};

// ================= ROUTE =================

router.post("/message", async (req, res) => {
  try {
    const { message, userId } = req.body;

    if (!message) {
      return res.json({ reply: "👋 Please type something!" });
    }

    const query = message.toLowerCase();
    const menu = await loadMenu();
    const season = getSeason();

    let items = [];
    let reply = "";

    const intent = detectIntent(query);

    // ============ SEASON ============
    if (intent === "SEASON") {
      const seasonal = menu.sort((a, b) => b.rating - a.rating).slice(0, 5);

      items = seasonal;

      reply =
        `${season.emoji} *Today's Recommendations*\n\n` + formatItems(items);
    }

    // ============ INFO ============
    else if (intent === "INFO") {
      reply =
        `🏠 *FlavorFusion*\n` +
        `📍 Mumbai\n` +
        `⏰ 11 AM - 11 PM\n` +
        `🚚 Delivery available\n` +
        `📞 +91 9876543210`;
    }

    // ============ ORDER ============
    else if (intent === "ORDER" && userId) {
      const order = await Order.findOne({ user: userId }).sort({
        createdAt: -1,
      });

      if (!order) {
        reply = "📭 No orders found.";
      } else {
        reply =
          `📦 Order Status: ${order.status}\n` +
          `💰 ₹${order.totalAmount}\n` +
          `🍽️ Items: ${order.items.map((i) => i.name).join(", ")}`;
      }
    }

    // ============ BOOKING ============
    else if (intent === "BOOKING" && userId) {
      const booking = await Booking.findOne({
        user: userId,
      }).sort({ date: -1 });

      reply = booking
        ? `📅 Table booked for ${booking.numberOfGuests} people`
        : "📭 No bookings found";
    }

    // ============ BUDGET ============
    else if (intent === "BUDGET") {
      const amount = query.match(/\d+/)?.[0] || 300;

      items = menu
        .filter((i) => i.price <= amount)
        .sort((a, b) => b.rating - a.rating);

      reply = `💰 Under ₹${amount}\n\n${formatItems(items)}`;
    }

    // ============ VEG ============
    else if (intent === "VEG") {
      items = menu.filter((i) => i.isVeg).sort((a, b) => b.rating - a.rating);

      reply = "🌱 Veg Options\n\n" + formatItems(items);
    }

    // ============ NON VEG ============
    else if (intent === "NONVEG") {
      items = menu.filter((i) => !i.isVeg).sort((a, b) => b.rating - a.rating);

      reply = "🍗 Non-Veg Options\n\n" + formatItems(items);
    }

    // ============ SPICY ============
    else if (intent === "SPICY") {
      items = menu.filter(
        (i) => i.spicyLevel === "Hot" || i.spicyLevel === "Extra Hot",
      );

      reply = "🌶️ Spicy Items\n\n" + formatItems(items);
    }

    // ============ DESSERT ============
    else if (intent === "DESSERT") {
      items = menu.filter((i) => i.category === "Desserts");

      reply = "🍰 Desserts\n\n" + formatItems(items);
    }

    // ============ DRINK ============
    else if (intent === "DRINK") {
      items = menu.filter((i) => i.category === "Beverages");

      reply = "🥤 Drinks\n\n" + formatItems(items);
    }

    // ============ POPULAR ============
    else if (intent === "POPULAR") {
      items = [...menu].sort((a, b) => b.rating - a.rating).slice(0, 5);

      reply = "⭐ Popular Items\n\n" + formatItems(items);
    }

    // ============ SEARCH ============
    else {
      const found = menu.filter((i) => i.name.toLowerCase().includes(query));

      if (found.length) {
        items = found;
        reply = "🍽️ Found items:\n\n" + formatItems(found);
      } else {
        reply =
          "🤔 Not found. Try:\n" + "• Popular dishes\n• Veg food\n• Under ₹300";
      }
    }

    res.json({
      reply,
      recommendations: items.map((i) => ({
        id: i._id,
        name: i.name,
        price: i.price,
        image: i.image,
        isVeg: i.isVeg,
      })),
    });
  } catch (err) {
    console.error(err);
    res.json({
      reply: "⚠️ Server error. Try again later.",
    });
  }
});

// ================= SUGGESTIONS =================

router.get("/suggestions", (req, res) => {
  res.json({
    suggestions: [
      "Popular dishes",
      "Vegetarian food",
      "Under ₹300",
      "Spicy food",
      "Desserts",
      "Track order",
    ],
  });
});

module.exports = router;
