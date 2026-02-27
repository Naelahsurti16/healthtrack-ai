/**
 * Comprehensive Food Database (MyFitnessPal-style)
 * Includes foods from all cuisines, packaged foods, protein supplements, etc.
 */

const FOOD_DATABASE = {
  // === BASIC FOODS ===
  fruits: [
    { id: '1', label: 'Apple', category: 'Fruits', calories: 52, protein: 0.3, carbs: 14, fats: 0.2, fiber: 2.4, sugar: 10.4, sodium: 1 },
    { id: '2', label: 'Banana', category: 'Fruits', calories: 89, protein: 1.1, carbs: 23, fats: 0.3, fiber: 2.6, sugar: 12.2, sodium: 1 },
    { id: '3', label: 'Orange', category: 'Fruits', calories: 47, protein: 0.9, carbs: 12, fats: 0.1, fiber: 2.4, sugar: 9.4, sodium: 0 },
    { id: '4', label: 'Strawberries', category: 'Fruits', calories: 32, protein: 0.7, carbs: 8, fats: 0.3, fiber: 2.0, sugar: 4.9, sodium: 1 },
    { id: '5', label: 'Grapes', category: 'Fruits', calories: 69, protein: 0.7, carbs: 18, fats: 0.2, fiber: 0.9, sugar: 16, sodium: 3 },
    { id: '6', label: 'Mango', category: 'Fruits', calories: 60, protein: 0.8, carbs: 15, fats: 0.4, fiber: 1.6, sugar: 13.7, sodium: 1 },
    { id: '7', label: 'Avocado', category: 'Fruits', calories: 160, protein: 2, carbs: 9, fats: 15, fiber: 7, sugar: 0.7, sodium: 7 },
    { id: '8', label: 'Watermelon', category: 'Fruits', calories: 30, protein: 0.6, carbs: 8, fats: 0.2, fiber: 0.4, sugar: 6.2, sodium: 1 },
    { id: '9', label: 'Pineapple', category: 'Fruits', calories: 50, protein: 0.5, carbs: 13, fats: 0.1, fiber: 1.4, sugar: 10, sodium: 1 },
    { id: '10', label: 'Papaya', category: 'Fruits', calories: 43, protein: 0.5, carbs: 11, fats: 0.3, fiber: 1.7, sugar: 7.8, sodium: 8 },
  ],

  // === INDIAN CUISINE ===
  indian: [
    { id: '101', label: 'Chicken Curry', category: 'Indian', calories: 163, protein: 20, carbs: 4, fats: 8, fiber: 1, sugar: 2, sodium: 580 },
    { id: '102', label: 'Butter Chicken', category: 'Indian', calories: 289, protein: 18, carbs: 8, fats: 21, fiber: 1, sugar: 5, sodium: 650 },
    { id: '103', label: 'Biryani (Chicken)', category: 'Indian', calories: 298, protein: 15, carbs: 38, fats: 10, fiber: 2, sugar: 3, sodium: 720 },
    { id: '104', label: 'Dal (Lentil Curry)', category: 'Indian', calories: 120, protein: 7, carbs: 18, fats: 3, fiber: 7, sugar: 2, sodium: 450 },
    { id: '105', label: 'Samosas (2 pieces)', category: 'Indian', calories: 262, protein: 8, carbs: 34, fats: 11, fiber: 3, sugar: 2, sodium: 580 },
    { id: '106', label: 'Paneer Tikka', category: 'Indian', calories: 280, protein: 22, carbs: 8, fats: 18, fiber: 1, sugar: 4, sodium: 620 },
    { id: '107', label: 'Aloo Gobi (Potato Cauliflower)', category: 'Indian', calories: 156, protein: 4, carbs: 25, fats: 5, fiber: 4, sugar: 5, sodium: 520 },
    { id: '108', label: 'Palak Paneer (Spinach Cheese)', category: 'Indian', calories: 198, protein: 12, carbs: 10, fats: 13, fiber: 3, sugar: 3, sodium: 680 },
    { id: '109', label: 'Naan Bread', category: 'Indian', calories: 262, protein: 9, carbs: 46, fats: 5, fiber: 2, sugar: 3, sodium: 520 },
    { id: '110', label: 'Basmati Rice (cooked)', category: 'Indian', calories: 130, protein: 2.7, carbs: 28, fats: 0.3, fiber: 0.4, sugar: 0.1, sodium: 1 },
    { id: '111', label: 'Roti/Chapati', category: 'Indian', calories: 120, protein: 3, carbs: 22, fats: 3, fiber: 3, sugar: 1, sodium: 410 },
    { id: '112', label: 'Chana Masala (Chickpea Curry)', category: 'Indian', calories: 164, protein: 8, carbs: 27, fats: 4, fiber: 7, sugar: 5, sodium: 650 },
    { id: '113', label: 'Tandoori Chicken', category: 'Indian', calories: 186, protein: 25, carbs: 2, fats: 8, fiber: 0, sugar: 1, sodium: 540 },
    { id: '114', label: 'Lassi (Sweet)', category: 'Indian', calories: 98, protein: 3, carbs: 15, fats: 3, fiber: 0, sugar: 14, sodium: 45 },
    { id: '115', label: 'Gulab Jamun (2 pieces)', category: 'Indian', calories: 240, protein: 4, carbs: 40, fats: 8, fiber: 1, sugar: 30, sodium: 95 },
  ],

  // === CHINESE CUISINE ===
  chinese: [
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
    { id: '211', label: 'Dumplings (5 pieces)', category: 'Chinese', calories: 221, protein: 10, carbs: 28, fats: 7, fiber: 2, sugar: 2, sodium: 680 },
    { id: '212', label: 'Lo Mein', category: 'Chinese', calories: 237, protein: 8, carbs: 40, fats: 5, fiber: 3, sugar: 4, sodium: 860 },
  ],

  // === ITALIAN CUISINE ===
  italian: [
    { id: '301', label: 'Spaghetti with Meat Sauce', category: 'Italian', calories: 332, protein: 16, carbs: 48, fats: 9, fiber: 3, sugar: 8, sodium: 650 },
    { id: '302', label: 'Margherita Pizza (1 slice)', category: 'Italian', calories: 272, protein: 12, carbs: 33, fats: 10, fiber: 2, sugar: 3, sodium: 551 },
    { id: '303', label: 'Penne Arrabbiata', category: 'Italian', calories: 298, protein: 11, carbs: 52, fats: 6, fiber: 3, sugar: 5, sodium: 580 },
    { id: '304', label: 'Chicken Parmesan', category: 'Italian', calories: 445, protein: 35, carbs: 28, fats: 20, fiber: 2, sugar: 5, sodium: 920 },
    { id: '305', label: 'Fettuccine Alfredo', category: 'Italian', calories: 420, protein: 15, carbs: 48, fats: 19, fiber: 2, sugar: 3, sodium: 680 },
    { id: '306', label: 'Lasagna (slice)', category: 'Italian', calories: 377, protein: 20, carbs: 32, fats: 18, fiber: 3, sugar: 8, sodium: 850 },
    { id: '307', label: 'Risotto', category: 'Italian', calories: 158, protein: 4, carbs: 28, fats: 3, fiber: 1, sugar: 2, sodium: 520 },
    { id: '308', label: 'Caprese Salad', category: 'Italian', calories: 186, protein: 10, carbs: 4, fats: 15, fiber: 1, sugar: 3, sodium: 280 },
    { id: '309', label: 'Chicken Pasta', category: 'Italian', calories: 352, protein: 28, carbs: 42, fats: 8, fiber: 3, sugar: 4, sodium: 620 },
    { id: '310', label: 'Caesar Salad', category: 'Italian', calories: 168, protein: 8, carbs: 8, fats: 13, fiber: 2, sugar: 2, sodium: 890 },
  ],

  // === MEXICAN CUISINE ===
  mexican: [
    { id: '401', label: 'Chicken Burrito', category: 'Mexican', calories: 445, protein: 28, carbs: 48, fats: 15, fiber: 6, sugar: 3, sodium: 1280 },
    { id: '402', label: 'Beef Tacos (2 pieces)', category: 'Mexican', calories: 328, protein: 18, carbs: 28, fats: 15, fiber: 4, sugar: 2, sodium: 580 },
    { id: '403', label: 'Chicken Quesadilla', category: 'Mexican', calories: 528, protein: 32, carbs: 36, fats: 26, fiber: 2, sugar: 4, sodium: 1120 },
    { id: '404', label: 'Nachos', category: 'Mexican', calories: 346, protein: 13, carbs: 42, fats: 15, fiber: 4, sugar: 2, sodium: 890 },
    { id: '405', label: 'Guacamole', category: 'Mexican', calories: 160, protein: 2, carbs: 9, fats: 15, fiber: 7, sugar: 0.7, sodium: 7 },
    { id: '406', label: 'Enchiladas (2 pieces)', category: 'Mexican', calories: 462, protein: 22, carbs: 42, fats: 22, fiber: 5, sugar: 4, sodium: 980 },
    { id: '407', label: 'Chicken Fajitas', category: 'Mexican', calories: 310, protein: 32, carbs: 18, fats: 12, fiber: 4, sugar: 6, sodium: 850 },
    { id: '408', label: 'Chiles Rellenos', category: 'Mexican', calories: 298, protein: 12, carbs: 24, fats: 17, fiber: 3, sugar: 4, sodium: 680 },
    { id: '409', label: 'Pozole Soup', category: 'Mexican', calories: 192, protein: 16, carbs: 18, fats: 7, fiber: 4, sugar: 3, sodium: 920 },
    { id: '410', label: 'Tamales (2 pieces)', category: 'Mexican', calories: 323, protein: 10, carbs: 42, fats: 13, fiber: 3, sugar: 2, sodium: 750 },
  ],

  // === JAPANESE CUISINE ===
  japanese: [
    { id: '501', label: 'Sushi Roll (6 pieces)', category: 'Japanese', calories: 290, protein: 12, carbs: 42, fats: 6, fiber: 1, sugar: 5, sodium: 450 },
    { id: '502', label: 'Chicken Teriyaki', category: 'Japanese', calories: 236, protein: 28, carbs: 18, fats: 5, fiber: 1, sugar: 16, sodium: 980 },
    { id: '503', label: 'Ramen Noodles', category: 'Japanese', calories: 436, protein: 16, carbs: 64, fats: 14, fiber: 2, sugar: 2, sodium: 1720 },
    { id: '504', label: 'Miso Soup', category: 'Japanese', calories: 35, protein: 2, carbs: 4, fats: 1, fiber: 1, sugar: 1, sodium: 850 },
    { id: '505', label: 'Tempura Shrimp (6 pieces)', category: 'Japanese', calories: 298, protein: 18, carbs: 28, fats: 12, fiber: 1, sugar: 2, sodium: 680 },
    { id: '506', label: 'Yakitori (Chicken Skewers)', category: 'Japanese', calories: 186, protein: 22, carbs: 8, fats: 7, fiber: 0, sugar: 8, sodium: 520 },
    { id: '507', label: 'Beef Sukiyaki', category: 'Japanese', calories: 268, protein: 24, carbs: 12, fats: 14, fiber: 2, sugar: 8, sodium: 920 },
    { id: '508', label: 'Sashimi (Salmon)', category: 'Japanese', calories: 231, protein: 25, carbs: 0, fats: 13, fiber: 0, sugar: 0, sodium: 58 },
    { id: '509', label: 'Udon Noodles', category: 'Japanese', calories: 316, protein: 12, carbs: 58, fats: 4, fiber: 2, sugar: 3, sodium: 1200 },
    { id: '510', label: 'Chicken Katsu', category: 'Japanese', calories: 352, protein: 22, carbs: 24, fats: 18, fiber: 1, sugar: 2, sodium: 680 },
  ],

  // === THAI CUISINE ===
  thai: [
    { id: '601', label: 'Pad Thai', category: 'Thai', calories: 357, protein: 16, carbs: 54, fats: 9, fiber: 3, sugar: 12, sodium: 980 },
    { id: '602', label: 'Green Curry Chicken', category: 'Thai', calories: 267, protein: 22, carbs: 12, fats: 16, fiber: 2, sugar: 6, sodium: 820 },
    { id: '603', label: 'Tom Yum Soup', category: 'Thai', calories: 92, protein: 8, carbs: 8, fats: 3, fiber: 1, sugar: 4, sodium: 1280 },
    { id: '604', label: 'Pad See Ew', category: 'Thai', calories: 398, protein: 18, carbs: 62, fats: 10, fiber: 2, sugar: 8, sodium: 1120 },
    { id: '605', label: 'Massaman Curry', category: 'Thai', calories: 345, protein: 20, carbs: 28, fats: 18, fiber: 3, sugar: 8, sodium: 950 },
    { id: '606', label: 'Thai Fried Rice', category: 'Thai', calories: 328, protein: 12, carbs: 48, fats: 10, fiber: 2, sugar: 4, sodium: 980 },
    { id: '607', label: 'Chicken Satay (4 skewers)', category: 'Thai', calories: 286, protein: 28, carbs: 8, fats: 14, fiber: 1, sugar: 6, sodium: 680 },
    { id: '608', label: 'Papaya Salad', category: 'Thai', calories: 89, protein: 2, carbs: 18, fats: 2, fiber: 3, sugar: 12, sodium: 520 },
  ],

  // === PACKAGED FOODS & BRANDS ===
  packaged: [
    { id: '701', label: 'McDonald\'s Big Mac', category: 'Fast Food', calories: 563, protein: 25, carbs: 43, fats: 33, fiber: 3, sugar: 9, sodium: 1010 },
    { id: '702', label: 'McDonald\'s French Fries (medium)', category: 'Fast Food', calories: 323, protein: 4, carbs: 43, fats: 15, fiber: 4, sugar: 0, sodium: 260 },
    { id: '703', label: 'McDonald\'s Chicken McNuggets (10 pieces)', category: 'Fast Food', calories: 470, protein: 22, carbs: 29, fats: 30, fiber: 2, sugar: 1, sodium: 900 },
    { id: '704', label: 'McDonald\'s Quarter Pounder', category: 'Fast Food', calories: 520, protein: 26, carbs: 42, fats: 26, fiber: 3, sugar: 10, sodium: 1110 },
    { id: '705', label: 'Subway 6" Turkey Sub', category: 'Fast Food', calories: 280, protein: 18, carbs: 46, fats: 3.5, fiber: 5, sugar: 8, sodium: 810 },
    { id: '706', label: 'Subway 6" Chicken Teriyaki', category: 'Fast Food', calories: 350, protein: 26, carbs: 47, fats: 7, fiber: 5, sugar: 15, sodium: 930 },
    { id: '707', label: 'KFC Original Recipe Chicken (2 pieces)', category: 'Fast Food', calories: 530, protein: 36, carbs: 28, fats: 29, fiber: 2, sugar: 1, sodium: 1290 },
    { id: '708', label: 'KFC Coleslaw', category: 'Fast Food', calories: 170, protein: 1, carbs: 15, fats: 12, fiber: 2, sugar: 11, sodium: 240 },
    { id: '709', label: 'Domino\'s Cheese Pizza (2 slices)', category: 'Fast Food', calories: 580, protein: 24, carbs: 66, fats: 22, fiber: 3, sugar: 6, sodium: 1380 },
    { id: '710', label: 'Domino\'s Pepperoni Pizza (2 slices)', category: 'Fast Food', calories: 640, protein: 28, carbs: 66, fats: 28, fiber: 3, sugar: 6, sodium: 1520 },
    { id: '711', label: 'Starbucks Grande Latte (2% milk)', category: 'Coffee', calories: 190, protein: 13, carbs: 18, fats: 7, fiber: 0, sugar: 18, sodium: 170 },
    { id: '712', label: 'Starbucks Grande Cappuccino', category: 'Coffee', calories: 120, protein: 8, carbs: 12, fats: 4, fiber: 0, sugar: 10, sodium: 115 },
    { id: '713', label: 'Starbucks Grande Mocha', category: 'Coffee', calories: 360, protein: 13, carbs: 35, fats: 19, fiber: 3, sugar: 32, sodium: 170 },
    { id: '714', label: 'Coca-Cola (12 oz can)', category: 'Beverages', calories: 140, protein: 0, carbs: 39, fats: 0, fiber: 0, sugar: 39, sodium: 45 },
    { id: '715', label: 'Pepsi (12 oz can)', category: 'Beverages', calories: 150, protein: 0, carbs: 41, fats: 0, fiber: 0, sugar: 41, sodium: 30 },
    { id: '716', label: 'Lay\'s Classic Potato Chips (1 oz)', category: 'Snacks', calories: 160, protein: 2, carbs: 15, fats: 10, fiber: 1, sugar: 0.2, sodium: 170 },
    { id: '717', label: 'Oreo Cookies (3 cookies)', category: 'Snacks', calories: 160, protein: 2, carbs: 24, fats: 7, fiber: 1, sugar: 14, sodium: 135 },
    { id: '718', label: 'Doritos Nacho Cheese (1 oz)', category: 'Snacks', calories: 150, protein: 2, carbs: 16, fats: 8, fiber: 1, sugar: 1, sodium: 210 },
    { id: '719', label: 'Cheetos (1 oz)', category: 'Snacks', calories: 160, protein: 2, carbs: 15, fats: 10, fiber: 1, sugar: 1, sodium: 250 },
    { id: '720', label: 'Ritz Crackers (5 crackers)', category: 'Snacks', calories: 80, protein: 1, carbs: 10, fats: 4, fiber: 0, sugar: 1, sodium: 130 },
  ],

  // === PROTEIN SUPPLEMENTS ===
  protein: [
    { id: '801', label: 'Whey Protein Powder (1 scoop)', category: 'Supplements', calories: 120, protein: 24, carbs: 3, fats: 1, fiber: 0, sugar: 2, sodium: 50 },
    { id: '802', label: 'Protein Bar (Quest Bar)', category: 'Supplements', calories: 200, protein: 20, carbs: 21, fats: 8, fiber: 15, sugar: 1, sodium: 280 },
    { id: '803', label: 'Protein Shake (Premier Protein)', category: 'Supplements', calories: 160, protein: 30, carbs: 4, fats: 3, fiber: 0, sugar: 1, sodium: 150 },
    { id: '804', label: 'Casein Protein Powder (1 scoop)', category: 'Supplements', calories: 120, protein: 24, carbs: 3, fats: 1, fiber: 0, sugar: 2, sodium: 45 },
    { id: '805', label: 'Plant-Based Protein Powder (1 scoop)', category: 'Supplements', calories: 100, protein: 20, carbs: 4, fats: 2, fiber: 2, sugar: 1, sodium: 60 },
    { id: '806', label: 'Protein Pudding', category: 'Supplements', calories: 150, protein: 20, carbs: 9, fats: 4, fiber: 0, sugar: 5, sodium: 180 },
    { id: '807', label: 'Greek Yogurt Protein Drink', category: 'Supplements', calories: 140, protein: 20, carbs: 12, fats: 2, fiber: 0, sugar: 10, sodium: 120 },
    { id: '808', label: 'Protein Oats (prepared)', category: 'Supplements', calories: 280, protein: 32, carbs: 28, fats: 5, fiber: 4, sugar: 2, sodium: 180 },
    { id: '809', label: 'Beef Jerky (1 oz)', category: 'Supplements', calories: 116, protein: 9, carbs: 3, fats: 7, fiber: 0, sugar: 3, sodium: 505 },
    { id: '810', label: 'Protein Cookie', category: 'Supplements', calories: 220, protein: 15, carbs: 22, fats: 8, fiber: 5, sugar: 4, sodium: 250 },
  ],

  // === OTHER INTERNATIONAL CUISINES ===
  mediterranean: [
    { id: '901', label: 'Greek Salad', category: 'Mediterranean', calories: 230, protein: 8, carbs: 12, fats: 18, fiber: 3, sugar: 6, sodium: 680 },
    { id: '902', label: 'Hummus', category: 'Mediterranean', calories: 166, protein: 8, carbs: 14, fats: 9, fiber: 6, sugar: 0, sodium: 379 },
    { id: '903', label: 'Falafel (4 pieces)', category: 'Mediterranean', calories: 333, protein: 13, carbs: 31, fats: 18, fiber: 8, sugar: 2, sodium: 392 },
    { id: '904', label: 'Lamb Gyro', category: 'Mediterranean', calories: 593, protein: 24, carbs: 46, fats: 32, fiber: 2, sugar: 4, sodium: 980 },
    { id: '905', label: 'Moussaka', category: 'Mediterranean', calories: 377, protein: 20, carbs: 32, fats: 18, fiber: 3, sugar: 8, sodium: 850 },
  ],

  korean: [
    { id: '1001', label: 'Kimchi', category: 'Korean', calories: 23, protein: 1.1, carbs: 4, fats: 0.5, fiber: 1.6, sugar: 1.1, sodium: 670 },
    { id: '1002', label: 'Bulgogi (Korean BBQ Beef)', category: 'Korean', calories: 278, protein: 26, carbs: 12, fats: 14, fiber: 1, sugar: 10, sodium: 920 },
    { id: '1003', label: 'Bibimbap', category: 'Korean', calories: 452, protein: 18, carbs: 62, fats: 14, fiber: 4, sugar: 8, sodium: 1200 },
    { id: '1004', label: 'Korean Fried Chicken', category: 'Korean', calories: 365, protein: 22, carbs: 28, fats: 18, fiber: 1, sugar: 12, sodium: 850 },
    { id: '1005', label: 'Japchae (Glass Noodles)', category: 'Korean', calories: 298, protein: 8, carbs: 58, fats: 5, fiber: 2, sugar: 4, sodium: 680 },
  ],

  // === BASIC PROTEINS (already have some, adding more) ===
  proteins: [
    { id: '1101', label: 'Chicken Breast', category: 'Meat', calories: 165, protein: 31, carbs: 0, fats: 3.6, fiber: 0, sugar: 0, sodium: 74 },
    { id: '1102', label: 'Chicken Thigh', category: 'Meat', calories: 209, protein: 26, carbs: 0, fats: 10.9, fiber: 0, sugar: 0, sodium: 84 },
    { id: '1103', label: 'Salmon', category: 'Fish', calories: 208, protein: 20, carbs: 0, fats: 12, fiber: 0, sugar: 0, sodium: 44 },
    { id: '1104', label: 'Tuna', category: 'Fish', calories: 116, protein: 26, carbs: 0, fats: 1, fiber: 0, sugar: 0, sodium: 396 },
    { id: '1105', label: 'Beef Steak', category: 'Meat', calories: 250, protein: 26, carbs: 0, fats: 17, fiber: 0, sugar: 0, sodium: 72 },
    { id: '1106', label: 'Ground Beef (80/20)', category: 'Meat', calories: 254, protein: 18, carbs: 0, fats: 20, fiber: 0, sugar: 0, sodium: 72 },
    { id: '1107', label: 'Turkey Breast', category: 'Meat', calories: 135, protein: 30, carbs: 0, fats: 1, fiber: 0, sugar: 0, sodium: 59 },
    { id: '1108', label: 'Pork Chop', category: 'Meat', calories: 211, protein: 27, carbs: 0, fats: 10, fiber: 0, sugar: 0, sodium: 62 },
    { id: '1109', label: 'Shrimp', category: 'Seafood', calories: 85, protein: 18, carbs: 0, fats: 0.5, fiber: 0, sugar: 0, sodium: 111 },
    { id: '1110', label: 'Cod', category: 'Fish', calories: 82, protein: 18, carbs: 0, fats: 0.7, fiber: 0, sugar: 0, sodium: 54 },
  ],

  // === GRAINS & CARBS ===
  grains: [
    { id: '1201', label: 'Brown Rice (cooked)', category: 'Grains', calories: 111, protein: 2.6, carbs: 23, fats: 0.9, fiber: 1.8, sugar: 0.4, sodium: 5 },
    { id: '1202', label: 'White Rice (cooked)', category: 'Grains', calories: 130, protein: 2.7, carbs: 28, fats: 0.3, fiber: 0.4, sugar: 0.1, sodium: 1 },
    { id: '1203', label: 'Quinoa (cooked)', category: 'Grains', calories: 120, protein: 4.4, carbs: 22, fats: 1.9, fiber: 2.8, sugar: 0.9, sodium: 7 },
    { id: '1204', label: 'Oatmeal (cooked)', category: 'Grains', calories: 68, protein: 2.4, carbs: 12, fats: 1.4, fiber: 1.7, sugar: 0.5, sodium: 49 },
    { id: '1205', label: 'Whole Wheat Bread (1 slice)', category: 'Grains', calories: 81, protein: 4, carbs: 14, fats: 1.4, fiber: 2.3, sugar: 2, sodium: 132 },
    { id: '1206', label: 'White Bread (1 slice)', category: 'Grains', calories: 75, protein: 2.5, carbs: 14, fats: 1, fiber: 0.9, sugar: 1.9, sodium: 150 },
    { id: '1207', label: 'Pasta (cooked)', category: 'Grains', calories: 131, protein: 5, carbs: 25, fats: 1.1, fiber: 1.8, sugar: 0.6, sodium: 1 },
  ],
};

// Flatten all foods into single array
function getAllFoods() {
  const allFoods = [];
  Object.values(FOOD_DATABASE).forEach(categoryFoods => {
    allFoods.push(...categoryFoods);
  });
  return allFoods;
}

module.exports = { FOOD_DATABASE, getAllFoods };
