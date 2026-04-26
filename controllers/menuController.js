const MenuItem = require('../models/MenuItem');

// @desc    Get all menu items with filters
// @route   GET /api/menu
// @access  Public
const getMenuItems = async (req, res) => {
  try {
    const {
      category,
      minPrice,
      maxPrice,
      isVeg,
      spicyLevel,
      search,
      sortBy,
      page = 1,
      limit = 20,
      isPopular
    } = req.query;

    let query = { isAvailable: true };

    // Category filter
    if (category && category !== 'all') {
      query.category = category;
    }

    // Price range filter
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }

    // Veg/Non-veg filter
    if (isVeg !== undefined && isVeg !== '') {
      query.isVeg = isVeg === 'true';
    }

    // Spicy level filter
    if (spicyLevel && spicyLevel !== 'all') {
      query.spicyLevel = spicyLevel;
    }

    // Popular filter
    if (isPopular === 'true') {
      query.isPopular = true;
    }

    // Search filter
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Sorting
    let sort = {};
    switch (sortBy) {
      case 'price_asc':
        sort = { price: 1 };
        break;
      case 'price_desc':
        sort = { price: -1 };
        break;
      case 'rating_desc':
        sort = { rating: -1 };
        break;
      case 'name_asc':
        sort = { name: 1 };
        break;
      default:
        sort = { createdAt: -1 };
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [menuItems, totalCount] = await Promise.all([
      MenuItem.find(query)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      MenuItem.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: menuItems,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCount / parseInt(limit)),
        totalItems: totalCount,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get menu items error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch menu items'
    });
  }
};

// @desc    Get single menu item by ID
// @route   GET /api/menu/:id
// @access  Public
const getMenuItemById = async (req, res) => {
  try {
    const menuItem = await MenuItem.findById(req.params.id);
    
    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }
    
    res.json({
      success: true,
      data: menuItem
    });
  } catch (error) {
    console.error('Get menu item error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch menu item'
    });
  }
};

// @desc    Get all categories with counts
// @route   GET /api/menu/categories
// @access  Public
const getCategories = async (req, res) => {
  try {
    const categories = await MenuItem.aggregate([
      { $match: { isAvailable: true } },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          minPrice: { $min: '$price' },
          maxPrice: { $max: '$price' }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    res.json({
      success: true,
      data: categories.map(cat => ({
        name: cat._id,
        count: cat.count,
        minPrice: cat.minPrice,
        maxPrice: cat.maxPrice
      }))
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch categories'
    });
  }
};

// @desc    Get popular items
// @route   GET /api/menu/popular
// @access  Public
const getPopularItems = async (req, res) => {
  try {
    const popularItems = await MenuItem.find({ isAvailable: true, isPopular: true })
      .sort({ rating: -1 })
      .limit(8);
    
    res.json({
      success: true,
      data: popularItems
    });
  } catch (error) {
    console.error('Get popular items error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch popular items'
    });
  }
};

// @desc    Get recommended items based on user preferences
// @route   POST /api/menu/recommendations
// @access  Private
const getRecommendations = async (req, res) => {
  try {
    const { budget, preference, spicyLevel } = req.body;
    let query = { isAvailable: true };
    
    if (budget) {
      query.price = { $lte: budget };
    }
    
    if (preference === 'veg') {
      query.isVeg = true;
    } else if (preference === 'nonveg') {
      query.isVeg = false;
    }
    
    if (spicyLevel) {
      query.spicyLevel = spicyLevel;
    }
    
    const recommendations = await MenuItem.find(query)
      .sort({ rating: -1 })
      .limit(10);
    
    res.json({
      success: true,
      data: recommendations
    });
  } catch (error) {
    console.error('Get recommendations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch recommendations'
    });
  }
};

// ============ ADMIN CONTROLLERS ============

// @desc    Create new menu item (Admin only)
// @route   POST /api/admin/menu
// @access  Private/Admin
const createMenuItem = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      category,
      isVeg,
      spicyLevel,
      image,
      preparationTime,
      isPopular
    } = req.body;
    
    // Validation
    if (!name || !description || !price || !category) {
      return res.status(400).json({
        success: false,
        message: 'Name, description, price, and category are required'
      });
    }
    
    const menuItem = await MenuItem.create({
      name,
      description,
      price,
      category,
      isVeg: isVeg || true,
      spicyLevel: spicyLevel || 'Medium',
      image: image || 'https://via.placeholder.com/300x200?text=Food+Item',
      preparationTime: preparationTime || 15,
      isPopular: isPopular || false
    });
    
    res.status(201).json({
      success: true,
      message: 'Menu item created successfully',
      data: menuItem
    });
  } catch (error) {
    console.error('Create menu item error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create menu item'
    });
  }
};

// @desc    Update menu item (Admin only)
// @route   PUT /api/admin/menu/:id
// @access  Private/Admin
const updateMenuItem = async (req, res) => {
  try {
    const menuItem = await MenuItem.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Menu item updated successfully',
      data: menuItem
    });
  } catch (error) {
    console.error('Update menu item error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update menu item'
    });
  }
};

// @desc    Delete menu item (Admin only)
// @route   DELETE /api/admin/menu/:id
// @access  Private/Admin
const deleteMenuItem = async (req, res) => {
  try {
    const menuItem = await MenuItem.findByIdAndDelete(req.params.id);
    
    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Menu item deleted successfully'
    });
  } catch (error) {
    console.error('Delete menu item error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete menu item'
    });
  }
};

module.exports = {
  getMenuItems,
  getMenuItemById,
  getCategories,
  getPopularItems,
  getRecommendations,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem
};