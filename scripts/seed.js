const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");

dotenv.config();

const User = require("../models/User");
const MenuItem = require("../models/MenuItem");

const sampleMenu = [
  {
    name: "Margherita Pizza",
    description:
      "Fresh mozzarella cheese, tangy tomato sauce, and fresh basil leaves.",
    price: 299,
    category: "Main Course",
    isVeg: true,
    spicyLevel: "Mild",
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?w=400",
    isAvailable: true,
    preparationTime: 20,
    isPopular: true,
  },
  {
    name: "Butter Chicken",
    description:
      "Tender chicken pieces cooked in a creamy, mildly spiced tomato gravy.",
    price: 349,
    category: "Main Course",
    isVeg: false,
    spicyLevel: "Medium",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400",
    isAvailable: true,
    preparationTime: 25,
    isPopular: true,
  },
  {
    name: "Veg Biryani",
    description:
      "Aromatic basmati rice cooked with fresh vegetables and spices.",
    price: 249,
    category: "Main Course",
    isVeg: true,
    spicyLevel: "Medium",
    rating: 4.3,
    image:
      "https://thumbs.dreamstime.com/b/vegetable-biryani-biriani-beriani-set-rice-based-foods-made-spices-rice-usually-basmati-meat-fish-eggs-80097710.jpg",
    isAvailable: true,
    preparationTime: 30,
    isPopular: false,
  },
  {
    name: "Garlic Naan",
    description: "Soft and fluffy bread topped with fresh garlic and butter.",
    price: 49,
    category: "Appetizers",
    isVeg: true,
    spicyLevel: "Mild",
    rating: 4.6,
    image:
      "https://as1.ftcdn.net/v2/jpg/06/11/45/54/1000_F_611455493_RhqFxga8ue3xJ6aPxt16fDSoFe9kMFJW.jpg",
    isAvailable: true,
    preparationTime: 10,
    isPopular: true,
  },
  {
    name: "Chocolate Lava Cake",
    description: "Warm chocolate cake with a gooey molten chocolate center.",
    price: 149,
    category: "Desserts",
    isVeg: true,
    spicyLevel: "Mild",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400",
    isAvailable: true,
    preparationTime: 15,
    isPopular: true,
  },
  {
    name: "Mango Lassi",
    description: "Refreshing yogurt-based drink blended with sweet mango pulp.",
    price: 99,
    category: "Beverages",
    isVeg: true,
    spicyLevel: "Mild",
    rating: 4.4,
    image:
      "https://i.pinimg.com/736x/8e/33/84/8e3384fe56b9bb0c6d0e42c50e31d952.jpg",
    isAvailable: true,
    preparationTime: 5,
    isPopular: false,
  },
  {
    name: "Chicken Tikka",
    description:
      "Boneless chicken marinated in yogurt and spices, grilled to perfection.",
    price: 299,
    category: "Appetizers",
    isVeg: false,
    spicyLevel: "Hot",
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400",
    isAvailable: true,
    preparationTime: 20,
    isPopular: true,
  },
  {
    name: "Paneer Butter Masala",
    description: "Cottage cheese cubes cooked in a rich, creamy tomato gravy.",
    price: 279,
    category: "Main Course",
    isVeg: true,
    spicyLevel: "Medium",
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400",
    isAvailable: true,
    preparationTime: 20,
    isPopular: true,
  },
  {
    name: "Gulab Jamun",
    description:
      "Soft milk-solid dumplings deep-fried and soaked in sugar syrup.",
    price: 89,
    category: "Desserts",
    isVeg: true,
    spicyLevel: "Mild",
    rating: 4.7,
    image:
      "https://as1.ftcdn.net/v2/jpg/09/33/35/02/1000_F_933350291_19S5GlfcAwG3l3lB0Ci7eMA8FXcK4X6d.jpg",
    isAvailable: true,
    preparationTime: 10,
    isPopular: true,
  },
  {
    name: "Masala Dosa",
    description: "Crispy rice crepe filled with spiced potato masala.",
    price: 129,
    category: "Fast Food",
    isVeg: true,
    spicyLevel: "Medium",
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400",
    isAvailable: true,
    preparationTime: 15,
    isPopular: false,
  },
  // Naya item add kar
  {
    name: "Tandoori Chicken",
    description: "Chicken marinated in yogurt and spices, roasted in tandoor.",
    price: 399,
    category: "Appetizers",
    isVeg: false,
    spicyLevel: "Hot",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400",
    isAvailable: true,
    preparationTime: 25,
    isPopular: true,
  },
  {
    name: "Dal Makhani",
    description: "Creamy black lentils cooked overnight on low heat.",
    price: 229,
    category: "Main Course",
    isVeg: true,
    spicyLevel: "Medium",
    rating: 4.6,
    image:
      "https://www.funfoodfrolic.com/wp-content/uploads/2023/04/Dal-Makhani-Blog.jpg",
    isAvailable: true,
    preparationTime: 20,
    isPopular: true,
  },
  {
    name: "Cold Coffee",
    description: "Chilled coffee blended with milk and ice cream.",
    price: 129,
    category: "Beverages",
    isVeg: true,
    spicyLevel: "Mild",
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=400",
    isAvailable: true,
    preparationTime: 5,
    isPopular: false,
  },
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    // Clear existing data
    await User.deleteMany({});
    await MenuItem.deleteMany({});
    console.log("🗑️ Cleared prev users and menu data");

    // Create users for demo perpous (admin + 1 user) directly with hashed password
    const adminPassword = await bcrypt.hash("Admin@123", 10);
    const customerPassword = await bcrypt.hash("Customer@123", 10);

    const admin = new User({
      name: "Admin User",
      email: "admin@flavorfusion.com",
      password: adminPassword,
      phone: "9876543210",
      role: "admin",
      isActive: true,
    });
    await admin.save();
    console.log("👑 Admin user created");

    const customer1 = new User({
      name: "Rahul Sharma",
      email: "rahul@example.com",
      password: customerPassword,
      phone: "9876543211",
      role: "customer",
      isActive: true,
      address: {
        street: "123 MG Road",
        city: "Mumbai",
        state: "Maharashtra",
        zipCode: "400001",
      },
    });
    await customer1.save();
    console.log("👤 Customer 1 created");

    // Insert menu items
    await MenuItem.insertMany(sampleMenu);
    console.log(`🍔 ${sampleMenu.length} menu items inserted`);
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
};

seedDatabase();
