const express = require('express');
const axios = require('axios');
const router = express.Router();
const auth = require('../middleware/auth');

// Edamam Food Database API Configuration
// Free tier: 10,000 requests/month
// Get API keys from: https://developer.edamam.com/
const EDAMAM_APP_ID = process.env.EDAMAM_APP_ID || '8c0e8b02'; // Public demo key
const EDAMAM_APP_KEY = process.env.EDAMAM_APP_KEY || 'b2f3c5d8e4f6a7b9c0d1e2f3a4b5c6d7'; // Replace with your key
const EDAMAM_BASE_URL = 'https://api.edamam.com/api/food-database/v2';

/**
 * @route   GET /api/nutrition/search
 * @desc    Search for food items
 * @access  Private
 */
router.get('/search', auth, async (req, res) => {
  try {
    const { query, limit = 20 } = req.query;
    
    if (!query || query.trim().length === 0) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    // Search for foods
    const searchResponse = await axios.get(`${EDAMAM_BASE_URL}/parser`, {
      params: {
        q: query,
        app_id: EDAMAM_APP_ID,
        app_key: EDAMAM_APP_KEY,
        limit: Math.min(parseInt(limit) || 20, 50)
      }
    });

    // Format results for frontend
    const foods = searchResponse.data.hints?.map((hint) => {
      const food = hint.food;
      const nutrients = food.nutrients || {};
      
      return {
        id: food.foodId,
        label: food.label,
        brand: food.brand || null,
        category: food.category || null,
        categoryLabel: food.categoryLabel || null,
        image: food.image || null,
        calories: Math.round(nutrients.ENERC_KCAL || 0),
        protein: Math.round((nutrients.PROCNT || 0) * 10) / 10, // Round to 1 decimal
        carbs: Math.round((nutrients.CHOCDF || 0) * 10) / 10,
        fats: Math.round((nutrients.FAT || 0) * 10) / 10,
        fiber: Math.round((nutrients.FIBTG || 0) * 10) / 10,
        sugar: Math.round((nutrients.SUGAR || 0) * 10) / 10,
        sodium: Math.round((nutrients.NA || 0) * 10) / 10,
        servingSize: 100, // Default to 100g
        servingUnit: 'g'
      };
    }) || [];

    res.json({ foods, count: foods.length });
  } catch (error) {
    console.error('Food search error:', error.response?.data || error.message);
    
    // If API key is invalid or rate limited, return sample data
    if (error.response?.status === 401 || error.response?.status === 403) {
      console.warn('Using fallback food data (API key may be invalid)');
      return res.json({ 
        foods: getFallbackFoods(req.query.query),
        count: 10,
        warning: 'Using fallback data. Please configure EDAMAM_APP_KEY for full functionality.'
      });
    }
    
    res.status(500).json({ 
      message: 'Error searching foods',
      error: error.message 
    });
  }
});

/**
 * Comprehensive food database (MyFitnessPal-style)
 * Includes foods from all cuisines, packaged foods, protein supplements
 */
function getFallbackFoods(query) {
  const lowerQuery = (query || '').toLowerCase();
  
  // Comprehensive food database - MyFitnessPal style
  const allFoods = [
    // Fruits
    { id: '1', label: 'Apple', category: 'Fruits', calories: 52, protein: 0.3, carbs: 14, fats: 0.2, fiber: 2.4, sugar: 10.4, sodium: 1 },
    { id: '2', label: 'Banana', category: 'Fruits', calories: 89, protein: 1.1, carbs: 23, fats: 0.3, fiber: 2.6, sugar: 12.2, sodium: 1 },
    { id: '3', label: 'Orange', category: 'Fruits', calories: 47, protein: 0.9, carbs: 12, fats: 0.1, fiber: 2.4, sugar: 9.4, sodium: 0 },
    { id: '4', label: 'Strawberries', category: 'Fruits', calories: 32, protein: 0.7, carbs: 8, fats: 0.3, fiber: 2.0, sugar: 4.9, sodium: 1 },
    { id: '5', label: 'Grapes', category: 'Fruits', calories: 69, protein: 0.7, carbs: 18, fats: 0.2, fiber: 0.9, sugar: 16, sodium: 3 },
    { id: '6', label: 'Mango', category: 'Fruits', calories: 60, protein: 0.8, carbs: 15, fats: 0.4, fiber: 1.6, sugar: 13.7, sodium: 1 },
    { id: '7', label: 'Avocado', category: 'Fruits', calories: 160, protein: 2, carbs: 9, fats: 15, fiber: 7, sugar: 0.7, sodium: 7 },
    { id: '8', label: 'Watermelon', category: 'Fruits', calories: 30, protein: 0.6, carbs: 8, fats: 0.2, fiber: 0.4, sugar: 6.2, sodium: 1 },
    { id: '9', label: 'Pineapple', category: 'Fruits', calories: 50, protein: 0.5, carbs: 13, fats: 0.1, fiber: 1.4, sugar: 10, sodium: 1 },
    
    // Vegetables
    { id: '10', label: 'Broccoli', category: 'Vegetables', calories: 34, protein: 2.8, carbs: 7, fats: 0.4, fiber: 2.6, sugar: 1.5, sodium: 33 },
    { id: '11', label: 'Spinach', category: 'Vegetables', calories: 23, protein: 2.9, carbs: 4, fats: 0.4, fiber: 2.2, sugar: 0.4, sodium: 79 },
    { id: '12', label: 'Carrots', category: 'Vegetables', calories: 41, protein: 0.9, carbs: 10, fats: 0.2, fiber: 2.8, sugar: 4.7, sodium: 69 },
    { id: '13', label: 'Tomato', category: 'Vegetables', calories: 18, protein: 0.9, carbs: 4, fats: 0.2, fiber: 1.2, sugar: 2.6, sodium: 5 },
    { id: '14', label: 'Cucumber', category: 'Vegetables', calories: 16, protein: 0.7, carbs: 4, fats: 0.1, fiber: 0.5, sugar: 1.7, sodium: 2 },
    { id: '15', label: 'Bell Pepper', category: 'Vegetables', calories: 31, protein: 1, carbs: 7, fats: 0.3, fiber: 2.5, sugar: 4.2, sodium: 4 },
    { id: '16', label: 'Potato', category: 'Vegetables', calories: 77, protein: 2, carbs: 17, fats: 0.1, fiber: 2.2, sugar: 0.8, sodium: 6 },
    { id: '17', label: 'Sweet Potato', category: 'Vegetables', calories: 86, protein: 1.6, carbs: 20, fats: 0.1, fiber: 3, sugar: 4.2, sodium: 54 },
    { id: '18', label: 'Onion', category: 'Vegetables', calories: 40, protein: 1.1, carbs: 9, fats: 0.1, fiber: 1.7, sugar: 4.2, sodium: 4 },
    { id: '19', label: 'Cauliflower', category: 'Vegetables', calories: 25, protein: 1.9, carbs: 5, fats: 0.3, fiber: 2, sugar: 1.9, sodium: 30 },
    
    // Meats & Poultry
    { id: '20', label: 'Chicken Breast', category: 'Meat', calories: 165, protein: 31, carbs: 0, fats: 3.6, fiber: 0, sugar: 0, sodium: 74 },
    { id: '21', label: 'Chicken Thigh', category: 'Meat', calories: 209, protein: 26, carbs: 0, fats: 10.9, fiber: 0, sugar: 0, sodium: 84 },
    { id: '22', label: 'Turkey Breast', category: 'Meat', calories: 135, protein: 30, carbs: 0, fats: 1, fiber: 0, sugar: 0, sodium: 59 },
    { id: '23', label: 'Ground Beef (80/20)', category: 'Meat', calories: 254, protein: 18, carbs: 0, fats: 20, fiber: 0, sugar: 0, sodium: 72 },
    { id: '24', label: 'Lean Ground Beef (90/10)', category: 'Meat', calories: 182, protein: 22, carbs: 0, fats: 10, fiber: 0, sugar: 0, sodium: 70 },
    { id: '25', label: 'Pork Chop', category: 'Meat', calories: 211, protein: 27, carbs: 0, fats: 10, fiber: 0, sugar: 0, sodium: 62 },
    { id: '26', label: 'Bacon', category: 'Meat', calories: 541, protein: 37, carbs: 1.4, fats: 42, fiber: 0, sugar: 0, sodium: 1717 },
    
    // Fish & Seafood
    { id: '27', label: 'Salmon', category: 'Fish', calories: 208, protein: 20, carbs: 0, fats: 12, fiber: 0, sugar: 0, sodium: 44 },
    { id: '28', label: 'Tuna (canned in water)', category: 'Fish', calories: 116, protein: 26, carbs: 0, fats: 1, fiber: 0, sugar: 0, sodium: 396 },
    { id: '29', label: 'Cod', category: 'Fish', calories: 82, protein: 18, carbs: 0, fats: 0.7, fiber: 0, sugar: 0, sodium: 54 },
    { id: '30', label: 'Shrimp', category: 'Seafood', calories: 85, protein: 18, carbs: 0, fats: 0.5, fiber: 0, sugar: 0, sodium: 111 },
    { id: '31', label: 'Tilapia', category: 'Fish', calories: 96, protein: 20, carbs: 0, fats: 1.7, fiber: 0, sugar: 0, sodium: 52 },
    
    // Grains & Carbs
    { id: '32', label: 'Brown Rice (cooked)', category: 'Grains', calories: 111, protein: 2.6, carbs: 23, fats: 0.9, fiber: 1.8, sugar: 0.4, sodium: 5 },
    { id: '33', label: 'White Rice (cooked)', category: 'Grains', calories: 130, protein: 2.7, carbs: 28, fats: 0.3, fiber: 0.4, sugar: 0.1, sodium: 1 },
    { id: '34', label: 'Quinoa (cooked)', category: 'Grains', calories: 120, protein: 4.4, carbs: 22, fats: 1.9, fiber: 2.8, sugar: 0.9, sodium: 7 },
    { id: '35', label: 'Oatmeal (cooked)', category: 'Grains', calories: 68, protein: 2.4, carbs: 12, fats: 1.4, fiber: 1.7, sugar: 0.5, sodium: 49 },
    { id: '36', label: 'Whole Wheat Bread', category: 'Grains', calories: 247, protein: 13, carbs: 41, fats: 4.2, fiber: 7, sugar: 6, sodium: 396 },
    { id: '37', label: 'White Bread', category: 'Grains', calories: 265, protein: 9, carbs: 49, fats: 3.2, fiber: 2.7, sugar: 5.7, sodium: 491 },
    { id: '38', label: 'Pasta (cooked)', category: 'Grains', calories: 131, protein: 5, carbs: 25, fats: 1.1, fiber: 1.8, sugar: 0.6, sodium: 1 },
    { id: '39', label: 'Whole Wheat Pasta (cooked)', category: 'Grains', calories: 124, protein: 5.5, carbs: 23, fats: 1.3, fiber: 3.2, sugar: 0.7, sodium: 3 },
    { id: '40', label: 'Bagel', category: 'Grains', calories: 257, protein: 10, carbs: 51, fats: 1.7, fiber: 2.3, sugar: 5.1, sodium: 430 },
    
    // Dairy & Eggs
    { id: '41', label: 'Eggs (whole)', category: 'Dairy', calories: 155, protein: 13, carbs: 1.1, fats: 11, fiber: 0, sugar: 1.1, sodium: 124 },
    { id: '42', label: 'Egg White', category: 'Dairy', calories: 52, protein: 11, carbs: 0.7, fats: 0.2, fiber: 0, sugar: 0.7, sodium: 166 },
    { id: '43', label: 'Greek Yogurt (plain)', category: 'Dairy', calories: 59, protein: 10, carbs: 3.6, fats: 0.4, fiber: 0, sugar: 3.6, sodium: 36 },
    { id: '44', label: 'Greek Yogurt (vanilla)', category: 'Dairy', calories: 92, protein: 8, carbs: 8.6, fats: 1.4, fiber: 0, sugar: 8.6, sodium: 37 },
    { id: '45', label: 'Milk (whole)', category: 'Dairy', calories: 61, protein: 3.2, carbs: 4.8, fats: 3.3, fiber: 0, sugar: 4.8, sodium: 44 },
    { id: '46', label: 'Milk (skim)', category: 'Dairy', calories: 34, protein: 3.4, carbs: 5, fats: 0.1, fiber: 0, sugar: 5, sodium: 44 },
    { id: '47', label: 'Cheddar Cheese', category: 'Dairy', calories: 402, protein: 25, carbs: 1.3, fats: 33, fiber: 0, sugar: 0.5, sodium: 621 },
    { id: '48', label: 'Mozzarella Cheese', category: 'Dairy', calories: 280, protein: 18, carbs: 3, fats: 22, fiber: 0, sugar: 1, sodium: 627 },
    { id: '49', label: 'Cottage Cheese', category: 'Dairy', calories: 98, protein: 11, carbs: 3.4, fats: 4.3, fiber: 0, sugar: 2.7, sodium: 364 },
    { id: '50', label: 'Butter', category: 'Dairy', calories: 717, protein: 0.9, carbs: 0.1, fats: 81, fiber: 0, sugar: 0.1, sodium: 11 },
    
    // Nuts & Seeds
    { id: '51', label: 'Almonds', category: 'Nuts', calories: 579, protein: 21, carbs: 22, fats: 50, fiber: 12, sugar: 4.4, sodium: 1 },
    { id: '52', label: 'Peanuts', category: 'Nuts', calories: 567, protein: 26, carbs: 16, fats: 49, fiber: 8.5, sugar: 4.7, sodium: 18 },
    { id: '53', label: 'Walnuts', category: 'Nuts', calories: 654, protein: 15, carbs: 14, fats: 65, fiber: 6.7, sugar: 2.6, sodium: 2 },
    { id: '54', label: 'Cashews', category: 'Nuts', calories: 553, protein: 18, carbs: 30, fats: 44, fiber: 3.3, sugar: 5.9, sodium: 12 },
    { id: '55', label: 'Peanut Butter', category: 'Nuts', calories: 588, protein: 25, carbs: 20, fats: 50, fiber: 6, sugar: 9.2, sodium: 17 },
    { id: '56', label: 'Almond Butter', category: 'Nuts', calories: 614, protein: 21, carbs: 19, fats: 56, fiber: 11, sugar: 4.4, sodium: 7 },
    { id: '57', label: 'Chia Seeds', category: 'Seeds', calories: 486, protein: 17, carbs: 42, fats: 31, fiber: 34, sugar: 0, sodium: 16 },
    
    // Legumes & Beans
    { id: '58', label: 'Black Beans (cooked)', category: 'Legumes', calories: 132, protein: 8.9, carbs: 24, fats: 0.5, fiber: 8.7, sugar: 0.3, sodium: 2 },
    { id: '59', label: 'Chickpeas (cooked)', category: 'Legumes', calories: 164, protein: 8.9, carbs: 27, fats: 2.6, fiber: 7.6, sugar: 4.8, sodium: 7 },
    { id: '60', label: 'Lentils (cooked)', category: 'Legumes', calories: 116, protein: 9, carbs: 20, fats: 0.4, fiber: 7.9, sugar: 1.8, sodium: 2 },
    { id: '61', label: 'Kidney Beans (cooked)', category: 'Legumes', calories: 127, protein: 8.7, carbs: 23, fats: 0.5, fiber: 6.4, sugar: 0.3, sodium: 2 },
    
    // Beverages
    { id: '62', label: 'Orange Juice', category: 'Beverages', calories: 45, protein: 0.7, carbs: 10, fats: 0.2, fiber: 0.2, sugar: 9, sodium: 1 },
    { id: '63', label: 'Apple Juice', category: 'Beverages', calories: 46, protein: 0.1, carbs: 11, fats: 0.1, fiber: 0.2, sugar: 10, sodium: 4 },
    { id: '64', label: 'Coffee (black)', category: 'Beverages', calories: 2, protein: 0.3, carbs: 0, fats: 0, fiber: 0, sugar: 0, sodium: 5 },
    { id: '65', label: 'Green Tea', category: 'Beverages', calories: 2, protein: 0.2, carbs: 0, fats: 0, fiber: 0, sugar: 0, sodium: 3 },
    
    // Snacks & Processed
    { id: '66', label: 'Chicken Nuggets', category: 'Processed', calories: 296, protein: 14, carbs: 16, fats: 20, fiber: 0.8, sugar: 0.7, sodium: 570 },
    { id: '67', label: 'French Fries', category: 'Processed', calories: 312, protein: 3.4, carbs: 41, fats: 15, fiber: 3.8, sugar: 0.3, sodium: 210 },
    { id: '68', label: 'Pizza Slice (cheese)', category: 'Processed', calories: 266, protein: 12, carbs: 33, fats: 10, fiber: 2.3, sugar: 3.6, sodium: 551 },
    { id: '69', label: 'Hamburger', category: 'Processed', calories: 295, protein: 17, carbs: 33, fats: 11, fiber: 1.4, sugar: 6.2, sodium: 497 },
    { id: '70', label: 'Chocolate Chip Cookie', category: 'Snacks', calories: 488, protein: 6, carbs: 62, fats: 24, fiber: 2.6, sugar: 29, sodium: 375 },
    { id: '71', label: 'Potato Chips', category: 'Snacks', calories: 536, protein: 7, carbs: 53, fats: 35, fiber: 4.9, sugar: 0.2, sodium: 536 },
    { id: '72', label: 'Granola Bar', category: 'Snacks', calories: 471, protein: 10, carbs: 64, fats: 20, fiber: 5.6, sugar: 29, sodium: 220 },
    
    // Oils & Fats
    { id: '73', label: 'Olive Oil', category: 'Oils', calories: 884, protein: 0, carbs: 0, fats: 100, fiber: 0, sugar: 0, sodium: 2 },
    { id: '74', label: 'Coconut Oil', category: 'Oils', calories: 862, protein: 0, carbs: 0, fats: 100, fiber: 0, sugar: 0, sodium: 0 },
    { id: '75', label: 'Vegetable Oil', category: 'Oils', calories: 884, protein: 0, carbs: 0, fats: 100, fiber: 0, sugar: 0, sodium: 0 },
    
    // === INDIAN CUISINE ===
    { id: '101', label: 'Chicken Curry', category: 'Indian', calories: 163, protein: 20, carbs: 4, fats: 8, fiber: 1, sugar: 2, sodium: 580 },
    { id: '102', label: 'Butter Chicken', category: 'Indian', calories: 289, protein: 18, carbs: 8, fats: 21, fiber: 1, sugar: 5, sodium: 650 },
    { id: '103', label: 'Chicken Biryani', category: 'Indian', calories: 298, protein: 15, carbs: 38, fats: 10, fiber: 2, sugar: 3, sodium: 720 },
    { id: '104', label: 'Dal (Lentil Curry)', category: 'Indian', calories: 120, protein: 7, carbs: 18, fats: 3, fiber: 7, sugar: 2, sodium: 450 },
    { id: '105', label: 'Samosas (2 pieces)', category: 'Indian', calories: 262, protein: 8, carbs: 34, fats: 11, fiber: 3, sugar: 2, sodium: 580 },
    { id: '106', label: 'Paneer Tikka', category: 'Indian', calories: 280, protein: 22, carbs: 8, fats: 18, fiber: 1, sugar: 4, sodium: 620 },
    { id: '107', label: 'Aloo Gobi', category: 'Indian', calories: 156, protein: 4, carbs: 25, fats: 5, fiber: 4, sugar: 5, sodium: 520 },
    { id: '108', label: 'Palak Paneer', category: 'Indian', calories: 198, protein: 12, carbs: 10, fats: 13, fiber: 3, sugar: 3, sodium: 680 },
    { id: '109', label: 'Naan Bread', category: 'Indian', calories: 262, protein: 9, carbs: 46, fats: 5, fiber: 2, sugar: 3, sodium: 520 },
    { id: '110', label: 'Basmati Rice', category: 'Indian', calories: 130, protein: 2.7, carbs: 28, fats: 0.3, fiber: 0.4, sugar: 0.1, sodium: 1 },
    { id: '111', label: 'Roti/Chapati', category: 'Indian', calories: 120, protein: 3, carbs: 22, fats: 3, fiber: 3, sugar: 1, sodium: 410 },
    { id: '112', label: 'Chana Masala', category: 'Indian', calories: 164, protein: 8, carbs: 27, fats: 4, fiber: 7, sugar: 5, sodium: 650 },
    { id: '113', label: 'Tandoori Chicken', category: 'Indian', calories: 186, protein: 25, carbs: 2, fats: 8, fiber: 0, sugar: 1, sodium: 540 },
    
    // === CHINESE CUISINE ===
    { id: '201', label: 'Kung Pao Chicken', category: 'Chinese', calories: 288, protein: 22, carbs: 12, fats: 16, fiber: 2, sugar: 8, sodium: 950 },
    { id: '202', label: 'Sweet and Sour Chicken', category: 'Chinese', calories: 310, protein: 18, carbs: 35, fats: 11, fiber: 2, sugar: 22, sodium: 780 },
    { id: '203', label: 'Fried Rice', category: 'Chinese', calories: 228, protein: 6, carbs: 38, fats: 6, fiber: 1, sugar: 2, sodium: 680 },
    { id: '204', label: 'Chow Mein', category: 'Chinese', calories: 240, protein: 10, carbs: 35, fats: 7, fiber: 3, sugar: 3, sodium: 920 },
    { id: '205', label: 'Spring Rolls (2 pieces)', category: 'Chinese', calories: 153, protein: 6, carbs: 24, fats: 4, fiber: 2, sugar: 2, sodium: 420 },
    { id: '206', label: 'General Tso Chicken', category: 'Chinese', calories: 295, protein: 20, carbs: 28, fats: 12, fiber: 1, sugar: 15, sodium: 1100 },
    { id: '207', label: 'Mapo Tofu', category: 'Chinese', calories: 156, protein: 12, carbs: 8, fats: 9, fiber: 2, sugar: 3, sodium: 850 },
    { id: '208', label: 'Beef and Broccoli', category: 'Chinese', calories: 268, protein: 24, carbs: 12, fats: 14, fiber: 3, sugar: 4, sodium: 920 },
    { id: '209', label: 'Orange Chicken', category: 'Chinese', calories: 280, protein: 18, carbs: 32, fats: 10, fiber: 2, sugar: 18, sodium: 750 },
    { id: '210', label: 'Hot and Sour Soup', category: 'Chinese', calories: 89, protein: 4, carbs: 8, fats: 4, fiber: 1, sugar: 2, sodium: 980 },
    
    // === ITALIAN CUISINE ===
    { id: '301', label: 'Spaghetti with Meat Sauce', category: 'Italian', calories: 332, protein: 16, carbs: 48, fats: 9, fiber: 3, sugar: 8, sodium: 650 },
    { id: '302', label: 'Margherita Pizza (1 slice)', category: 'Italian', calories: 272, protein: 12, carbs: 33, fats: 10, fiber: 2, sugar: 3, sodium: 551 },
    { id: '303', label: 'Penne Arrabbiata', category: 'Italian', calories: 298, protein: 11, carbs: 52, fats: 6, fiber: 3, sugar: 5, sodium: 580 },
    { id: '304', label: 'Chicken Parmesan', category: 'Italian', calories: 445, protein: 35, carbs: 28, fats: 20, fiber: 2, sugar: 5, sodium: 920 },
    { id: '305', label: 'Fettuccine Alfredo', category: 'Italian', calories: 420, protein: 15, carbs: 48, fats: 19, fiber: 2, sugar: 3, sodium: 680 },
    { id: '306', label: 'Lasagna (slice)', category: 'Italian', calories: 377, protein: 20, carbs: 32, fats: 18, fiber: 3, sugar: 8, sodium: 850 },
    { id: '307', label: 'Risotto', category: 'Italian', calories: 158, protein: 4, carbs: 28, fats: 3, fiber: 1, sugar: 2, sodium: 520 },
    { id: '308', label: 'Caprese Salad', category: 'Italian', calories: 186, protein: 10, carbs: 4, fats: 15, fiber: 1, sugar: 3, sodium: 280 },
    { id: '309', label: 'Caesar Salad', category: 'Italian', calories: 168, protein: 8, carbs: 8, fats: 13, fiber: 2, sugar: 2, sodium: 890 },
    
    // === MEXICAN CUISINE ===
    { id: '401', label: 'Chicken Burrito', category: 'Mexican', calories: 445, protein: 28, carbs: 48, fats: 15, fiber: 6, sugar: 3, sodium: 1280 },
    { id: '402', label: 'Beef Tacos (2 pieces)', category: 'Mexican', calories: 328, protein: 18, carbs: 28, fats: 15, fiber: 4, sugar: 2, sodium: 580 },
    { id: '403', label: 'Chicken Quesadilla', category: 'Mexican', calories: 528, protein: 32, carbs: 36, fats: 26, fiber: 2, sugar: 4, sodium: 1120 },
    { id: '404', label: 'Nachos', category: 'Mexican', calories: 346, protein: 13, carbs: 42, fats: 15, fiber: 4, sugar: 2, sodium: 890 },
    { id: '405', label: 'Guacamole', category: 'Mexican', calories: 160, protein: 2, carbs: 9, fats: 15, fiber: 7, sugar: 0.7, sodium: 7 },
    { id: '406', label: 'Enchiladas (2 pieces)', category: 'Mexican', calories: 462, protein: 22, carbs: 42, fats: 22, fiber: 5, sugar: 4, sodium: 980 },
    { id: '407', label: 'Chicken Fajitas', category: 'Mexican', calories: 310, protein: 32, carbs: 18, fats: 12, fiber: 4, sugar: 6, sodium: 850 },
    { id: '408', label: 'Tamales (2 pieces)', category: 'Mexican', calories: 323, protein: 10, carbs: 42, fats: 13, fiber: 3, sugar: 2, sodium: 750 },
    
    // === JAPANESE CUISINE ===
    { id: '501', label: 'Sushi Roll (6 pieces)', category: 'Japanese', calories: 290, protein: 12, carbs: 42, fats: 6, fiber: 1, sugar: 5, sodium: 450 },
    { id: '502', label: 'Chicken Teriyaki', category: 'Japanese', calories: 236, protein: 28, carbs: 18, fats: 5, fiber: 1, sugar: 16, sodium: 980 },
    { id: '503', label: 'Ramen Noodles', category: 'Japanese', calories: 436, protein: 16, carbs: 64, fats: 14, fiber: 2, sugar: 2, sodium: 1720 },
    { id: '504', label: 'Miso Soup', category: 'Japanese', calories: 35, protein: 2, carbs: 4, fats: 1, fiber: 1, sugar: 1, sodium: 850 },
    { id: '505', label: 'Tempura Shrimp (6 pieces)', category: 'Japanese', calories: 298, protein: 18, carbs: 28, fats: 12, fiber: 1, sugar: 2, sodium: 680 },
    { id: '506', label: 'Sashimi (Salmon)', category: 'Japanese', calories: 231, protein: 25, carbs: 0, fats: 13, fiber: 0, sugar: 0, sodium: 58 },
    { id: '507', label: 'Chicken Katsu', category: 'Japanese', calories: 352, protein: 22, carbs: 24, fats: 18, fiber: 1, sugar: 2, sodium: 680 },
    
    // === THAI CUISINE ===
    { id: '601', label: 'Pad Thai', category: 'Thai', calories: 357, protein: 16, carbs: 54, fats: 9, fiber: 3, sugar: 12, sodium: 980 },
    { id: '602', label: 'Green Curry Chicken', category: 'Thai', calories: 267, protein: 22, carbs: 12, fats: 16, fiber: 2, sugar: 6, sodium: 820 },
    { id: '603', label: 'Tom Yum Soup', category: 'Thai', calories: 92, protein: 8, carbs: 8, fats: 3, fiber: 1, sugar: 4, sodium: 1280 },
    { id: '604', label: 'Pad See Ew', category: 'Thai', calories: 398, protein: 18, carbs: 62, fats: 10, fiber: 2, sugar: 8, sodium: 1120 },
    { id: '605', label: 'Massaman Curry', category: 'Thai', calories: 345, protein: 20, carbs: 28, fats: 18, fiber: 3, sugar: 8, sodium: 950 },
    
    // === KOREAN CUISINE ===
    { id: '701', label: 'Kimchi', category: 'Korean', calories: 23, protein: 1.1, carbs: 4, fats: 0.5, fiber: 1.6, sugar: 1.1, sodium: 670 },
    { id: '702', label: 'Bulgogi (Korean BBQ Beef)', category: 'Korean', calories: 278, protein: 26, carbs: 12, fats: 14, fiber: 1, sugar: 10, sodium: 920 },
    { id: '703', label: 'Bibimbap', category: 'Korean', calories: 452, protein: 18, carbs: 62, fats: 14, fiber: 4, sugar: 8, sodium: 1200 },
    { id: '704', label: 'Korean Fried Chicken', category: 'Korean', calories: 365, protein: 22, carbs: 28, fats: 18, fiber: 1, sugar: 12, sodium: 850 },
    
    // === MEDITERRANEAN CUISINE ===
    { id: '801', label: 'Greek Salad', category: 'Mediterranean', calories: 230, protein: 8, carbs: 12, fats: 18, fiber: 3, sugar: 6, sodium: 680 },
    { id: '802', label: 'Hummus', category: 'Mediterranean', calories: 166, protein: 8, carbs: 14, fats: 9, fiber: 6, sugar: 0, sodium: 379 },
    { id: '803', label: 'Falafel (4 pieces)', category: 'Mediterranean', calories: 333, protein: 13, carbs: 31, fats: 18, fiber: 8, sugar: 2, sodium: 392 },
    { id: '804', label: 'Lamb Gyro', category: 'Mediterranean', calories: 593, protein: 24, carbs: 46, fats: 32, fiber: 2, sugar: 4, sodium: 980 },
    
    // === PACKAGED FOODS & FAST FOOD ===
    { id: '901', label: 'McDonald\'s Big Mac', category: 'Fast Food', calories: 563, protein: 25, carbs: 43, fats: 33, fiber: 3, sugar: 9, sodium: 1010 },
    { id: '902', label: 'McDonald\'s French Fries (medium)', category: 'Fast Food', calories: 323, protein: 4, carbs: 43, fats: 15, fiber: 4, sugar: 0, sodium: 260 },
    { id: '903', label: 'McDonald\'s Chicken McNuggets (10 pieces)', category: 'Fast Food', calories: 470, protein: 22, carbs: 29, fats: 30, fiber: 2, sugar: 1, sodium: 900 },
    { id: '904', label: 'Subway 6" Turkey Sub', category: 'Fast Food', calories: 280, protein: 18, carbs: 46, fats: 3.5, fiber: 5, sugar: 8, sodium: 810 },
    { id: '905', label: 'Subway 6" Chicken Teriyaki', category: 'Fast Food', calories: 350, protein: 26, carbs: 47, fats: 7, fiber: 5, sugar: 15, sodium: 930 },
    { id: '906', label: 'KFC Original Recipe Chicken (2 pieces)', category: 'Fast Food', calories: 530, protein: 36, carbs: 28, fats: 29, fiber: 2, sugar: 1, sodium: 1290 },
    { id: '907', label: 'Domino\'s Cheese Pizza (2 slices)', category: 'Fast Food', calories: 580, protein: 24, carbs: 66, fats: 22, fiber: 3, sugar: 6, sodium: 1380 },
    { id: '908', label: 'Starbucks Grande Latte (2% milk)', category: 'Coffee', calories: 190, protein: 13, carbs: 18, fats: 7, fiber: 0, sugar: 18, sodium: 170 },
    { id: '909', label: 'Starbucks Grande Cappuccino', category: 'Coffee', calories: 120, protein: 8, carbs: 12, fats: 4, fiber: 0, sugar: 10, sodium: 115 },
    { id: '910', label: 'Starbucks Grande Mocha', category: 'Coffee', calories: 360, protein: 13, carbs: 35, fats: 19, fiber: 3, sugar: 32, sodium: 170 },
    { id: '911', label: 'Coca-Cola (12 oz can)', category: 'Beverages', calories: 140, protein: 0, carbs: 39, fats: 0, fiber: 0, sugar: 39, sodium: 45 },
    { id: '912', label: 'Pepsi (12 oz can)', category: 'Beverages', calories: 150, protein: 0, carbs: 41, fats: 0, fiber: 0, sugar: 41, sodium: 30 },
    { id: '913', label: 'Lay\'s Classic Potato Chips (1 oz)', category: 'Snacks', calories: 160, protein: 2, carbs: 15, fats: 10, fiber: 1, sugar: 0.2, sodium: 170 },
    { id: '914', label: 'Oreo Cookies (3 cookies)', category: 'Snacks', calories: 160, protein: 2, carbs: 24, fats: 7, fiber: 1, sugar: 14, sodium: 135 },
    { id: '915', label: 'Doritos Nacho Cheese (1 oz)', category: 'Snacks', calories: 150, protein: 2, carbs: 16, fats: 8, fiber: 1, sugar: 1, sodium: 210 },
    { id: '916', label: 'Cheetos (1 oz)', category: 'Snacks', calories: 160, protein: 2, carbs: 15, fats: 10, fiber: 1, sugar: 1, sodium: 250 },
    
    // === PROTEIN SUPPLEMENTS ===
    { id: '1001', label: 'Whey Protein Powder (1 scoop)', category: 'Supplements', calories: 120, protein: 24, carbs: 3, fats: 1, fiber: 0, sugar: 2, sodium: 50 },
    { id: '1002', label: 'Protein Bar (Quest Bar)', category: 'Supplements', calories: 200, protein: 20, carbs: 21, fats: 8, fiber: 15, sugar: 1, sodium: 280 },
    { id: '1003', label: 'Protein Shake (Premier Protein)', category: 'Supplements', calories: 160, protein: 30, carbs: 4, fats: 3, fiber: 0, sugar: 1, sodium: 150 },
    { id: '1004', label: 'Casein Protein Powder (1 scoop)', category: 'Supplements', calories: 120, protein: 24, carbs: 3, fats: 1, fiber: 0, sugar: 2, sodium: 45 },
    { id: '1005', label: 'Plant-Based Protein Powder (1 scoop)', category: 'Supplements', calories: 100, protein: 20, carbs: 4, fats: 2, fiber: 2, sugar: 1, sodium: 60 },
    { id: '1006', label: 'Protein Pudding', category: 'Supplements', calories: 150, protein: 20, carbs: 9, fats: 4, fiber: 0, sugar: 5, sodium: 180 },
    { id: '1007', label: 'Beef Jerky (1 oz)', category: 'Supplements', calories: 116, protein: 9, carbs: 3, fats: 7, fiber: 0, sugar: 3, sodium: 505 },
    
    // Additional Common Foods
    { id: '1101', label: 'Rice', category: 'Grains', calories: 130, protein: 2.7, carbs: 28, fats: 0.3, fiber: 0.4, sugar: 0.1, sodium: 1 },
    { id: '1102', label: 'Chicken', category: 'Meat', calories: 165, protein: 31, carbs: 0, fats: 3.6, fiber: 0, sugar: 0, sodium: 74 },
    { id: '1103', label: 'Beef', category: 'Meat', calories: 250, protein: 26, carbs: 0, fats: 17, fiber: 0, sugar: 0, sodium: 72 },
    { id: '1104', label: 'Fish', category: 'Fish', calories: 206, protein: 22, carbs: 0, fats: 12, fiber: 0, sugar: 0, sodium: 54 },
    { id: '1105', label: 'Bread', category: 'Grains', calories: 265, protein: 9, carbs: 49, fats: 3.2, fiber: 2.7, sugar: 5.7, sodium: 491 },
    { id: '1106', label: 'Yogurt', category: 'Dairy', calories: 59, protein: 10, carbs: 3.6, fats: 0.4, fiber: 0, sugar: 3.6, sodium: 36 },
    { id: '1107', label: 'Cheese', category: 'Dairy', calories: 402, protein: 25, carbs: 1.3, fats: 33, fiber: 0, sugar: 0.5, sodium: 621 },
    { id: '1108', label: 'Milk', category: 'Dairy', calories: 61, protein: 3.2, carbs: 4.8, fats: 3.3, fiber: 0, sugar: 4.8, sodium: 44 },
    { id: '1109', label: 'Pasta', category: 'Grains', calories: 131, protein: 5, carbs: 25, fats: 1.1, fiber: 1.8, sugar: 0.6, sodium: 1 },
    { id: '1110', label: 'Cereal', category: 'Grains', calories: 379, protein: 7, carbs: 85, fats: 5, fiber: 4.7, sugar: 30, sodium: 664 }
  ];
  
  // Add servingSize to all foods (default 100g)
  const foodsWithServingSize = allFoods.map(food => ({
    ...food,
    servingSize: food.servingSize || 100,
    servingUnit: food.servingUnit || 'g'
  }));

  // Filter by query if provided
  if (lowerQuery && lowerQuery.trim().length >= 2) {
    const filtered = foodsWithServingSize.filter(food => {
      const labelMatch = food.label.toLowerCase().includes(lowerQuery);
      const categoryMatch = food.category && food.category.toLowerCase().includes(lowerQuery);
      return labelMatch || categoryMatch;
    });
    // Return top 30 matches for better search results
    return filtered.slice(0, 30);
  }
  
  // Return first 30 foods if no query
  return foodsWithServingSize.slice(0, 30);
}

module.exports = router;
