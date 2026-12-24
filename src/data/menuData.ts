import type { MenuItem } from "../types";

export const MENU_ITEMS: MenuItem[] = [
  // ==========================================================
  // 1. THALIS (₹70 to ₹200) — Categorized by Budget & Audience
  // ==========================================================
  {
    id: "thali-student-70",
    name: "College Student Pocket Veg Thali",
    category: "thalis",
    subCategory: "Budget & Student Tiffins",
    dietaryType: "veg",
    priceInr: 70,
    audienceTags: ["College Students", "Hostel & PG"],
    badge: "₹70 Value",
    description:
      "Hearty, pocket-friendly homestyle daily tiffin crafted for college students and hostelers in Boisar.",
    includes: [
      "3 Soft Whole-Wheat Chapatis",
      "1 Daily Seasonal Sabzi",
      "Homestyle Yellow Dal Tadka",
      "Steamed Kolam Rice",
      "Pickle & Fresh Onion-Cucumber Salad",
    ],
  },
  {
    id: "thali-school-90",
    name: "School Kids Balanced Mini Tiffin",
    category: "thalis",
    subCategory: "School Children Specials",
    dietaryType: "veg",
    priceInr: 90,
    audienceTags: ["School Children", "Mild Spice"],
    badge: "Kid Friendly",
    description:
      "Low-oil, mild-spiced nutritious lunch packed neatly in spill-proof tiffin compartments for school hours.",
    includes: [
      "2 Ghee Phulkas or Veg Pulao",
      "Mild Paneer / Aloo-Matar Sabzi",
      "Sweet Moong Dal Fry",
      "Fresh Seasonal Fruit Cubes",
      "1 Homemade Treat (Rava Ladoo / Cookie)",
    ],
  },
  {
    id: "thali-office-120",
    name: "Classic Office Executive Veg Thali",
    category: "thalis",
    subCategory: "Office & Family Tiffins",
    dietaryType: "veg",
    priceInr: 120,
    audienceTags: ["Office Workers", "Tarapur MIDC", "Daily Tiffin"],
    badge: "Bestseller",
    description:
      "Complete, energizing afternoon or dinner thali built for working professionals across Boisar & Tarapur MIDC.",
    includes: [
      "4 Soft Phulkas (Butter optional)",
      "1 Special Paneer / Veg Curry + 1 Dry Sabzi",
      "Dal Fry",
      "Jeera Rice",
      "Boondi Raita, Roasted Papad & 1 Gulab Jamun",
    ],
  },
  {
    id: "thali-nonveg-150",
    name: "Homestyle Non-Veg Chicken / Egg Thali",
    category: "thalis",
    subCategory: "Non-Veg Tiffin Thalis",
    dietaryType: "non_veg",
    priceInr: 150,
    audienceTags: ["Office Workers", "College Students", "Non-Veg Lovers"],
    badge: "High Protein",
    description:
      "Slow-simmered coastal-spiced Chicken Masala (or Double Egg Curry) served hot with soft rotis and rice.",
    includes: [
      "Homestyle Chicken Gravy (3 pcs) or Double Egg Masala",
      "4 Soft Chapatis or 2 Rice Bhakris",
      "Steamed Basmati / Kolam Rice",
      "Cooling Solkadhi / Chaas",
      "Kachumber Salad & Lemon Wedge",
    ],
  },
  {
    id: "thali-veg-180",
    name: "Heritage Executive Deluxe Veg Thali",
    category: "thalis",
    subCategory: "Deluxe Heritage Thalis",
    dietaryType: "veg",
    priceInr: 180,
    audienceTags: ["Office Guests", "Family Dinner", "Senior Citizens"],
    badge: "Chef's Pick",
    description:
      "Rich heritage vegetarian feast featuring slow-cooked Dal Makhani, Shahi Paneer, fragrant Pulao, and dessert.",
    includes: [
      "3 Butter Phulkas / Lachha Paratha",
      "Shahi Paneer Lababdar + Mix Veg Kolhapuri",
      "Slow-Cooked Dal Makhani",
      "Peas & Cashew Pulao",
      "Veg Raita, Masala Papad, Pickle & 2 Gulab Jamuns",
    ],
  },
  {
    id: "thali-nonveg-200",
    name: "La Baker Heritage Royal Non-Veg Thali",
    category: "thalis",
    subCategory: "Deluxe Heritage Thalis",
    dietaryType: "non_veg",
    priceInr: 200,
    audienceTags: ["Weekend Special", "Non-Veg Feast", "Executive"],
    badge: "Signature ₹200",
    description:
      "Our flagship ₹200 Royal Thali combining dry roasted Chicken Sukha, rich gravy, biryani-style rice, and sweets.",
    includes: [
      "Dry Roasted Chicken Sukha + Heritage Chicken Gravy",
      "1 Boiled Egg Masala Half",
      "3 Butter Chapatis / Bhakri + Mini Chicken Pulao",
      "Mint Raita, Crispy Papad & Solkadhi",
      "Chef's Heritage Dessert",
    ],
  },

  // ==========================================================
  // 2. WEEKLY & MONTHLY MEAL PLANS
  // ==========================================================
  {
    id: "plan-student-weekly",
    name: "Student Weekly Veg Tiffin Plan (6 Days)",
    category: "meal_plans",
    subCategory: "Weekly Meal Plans",
    dietaryType: "veg",
    priceInr: 400,
    planDuration: "weekly",
    planDays: 6,
    audienceTags: ["College Students", "6 Meals / Week"],
    badge: "Save ₹20",
    description:
      "Mon–Sat daily Student Veg Thali delivered to your Boisar hostel, college gate, or ready for takeaway.",
    includes: [
      "6 Fresh Veg Thalis (Mon–Sat)",
      "Rotating daily sabzi menu",
      "Lunch or Dinner slot choice",
      "Pause / reschedule 1 day prior",
    ],
  },
  {
    id: "plan-student-monthly",
    name: "Student Monthly Veg Tiffin Plan (26 Days)",
    category: "meal_plans",
    subCategory: "Monthly Meal Plans",
    dietaryType: "veg",
    priceInr: 1690,
    planDuration: "monthly",
    planDays: 26,
    audienceTags: ["College Students", "26 Meals / Month"],
    badge: "Best Student Value",
    description:
      "Full month of reliable, hygienic vegetarian meals for students in Boisar at just ₹65/meal.",
    includes: [
      "26 Daily Veg Thalis (Mon–Sat)",
      "Zero menu repetition across the week",
      "Sunday special add-on option",
      "Home Delivery or Takeaway",
    ],
  },
  {
    id: "plan-school-monthly",
    name: "School Children Nutritious Monthly Plan (24 Days)",
    category: "meal_plans",
    subCategory: "Monthly Meal Plans",
    dietaryType: "veg",
    priceInr: 1950,
    planDuration: "monthly",
    planDays: 24,
    audienceTags: ["School Children", "Morning Dispatch"],
    badge: "Parents' Trust",
    description:
      "Morning 7:30–9:30 AM freshly cooked, mild-spiced balanced lunch box ready before school bus pickup.",
    includes: [
      "24 Balanced School Lunch Tiffins",
      "Zero artificial preservatives or excess chili",
      "Includes fruit & homemade snack twice a week",
      "Morning doorstep delivery or quick pickup",
    ],
  },
  {
    id: "plan-office-weekly",
    name: "Office Executive Weekly Plan (6 Days)",
    category: "meal_plans",
    subCategory: "Weekly Meal Plans",
    dietaryType: "veg",
    priceInr: 690,
    planDuration: "weekly",
    planDays: 6,
    audienceTags: ["Office Workers", "Tarapur MIDC"],
    badge: "6-Day Trial",
    description:
      "6 days of Classic Office Veg Thalis (₹120 tier) delivered piping hot before your lunch break.",
    includes: [
      "6 Classic Office Veg Thalis",
      "4 Phulkas, 2 Sabzis, Dal, Jeera Rice, Raita & Sweet",
      "Guaranteed 12:30 PM office dispatch",
    ],
  },
  {
    id: "plan-office-monthly-veg",
    name: "Office Executive Monthly Veg Plan (26 Days)",
    category: "meal_plans",
    subCategory: "Monthly Meal Plans",
    dietaryType: "veg",
    priceInr: 2890,
    planDuration: "monthly",
    planDays: 26,
    audienceTags: ["Office Workers", "26 Meals / Month"],
    badge: "Popular Monthly",
    description:
      "Monthly lunch/dinner subscription of our Classic Office Veg Thali with priority Boisar & MIDC delivery.",
    includes: [
      "26 Classic Office Veg Thalis",
      "Weekly menu rotation with Paneer & festive specials",
      "Carry-forward up to 3 skipped days",
    ],
  },
  {
    id: "plan-office-monthly-nonveg",
    name: "Office & Fitness Monthly Non-Veg Plan (26 Days)",
    category: "meal_plans",
    subCategory: "Monthly Meal Plans",
    dietaryType: "non_veg",
    priceInr: 3590,
    planDuration: "monthly",
    planDays: 26,
    audienceTags: ["Office Workers", "Non-Veg", "High Protein"],
    badge: "Non-Veg Monthly",
    description:
      "Alternating Homestyle Chicken/Egg Non-Veg Thalis & Deluxe Veg days across 26 days every month.",
    includes: [
      "18 Homestyle Non-Veg Thalis + 8 Deluxe Veg Thalis",
      "Fresh halal/hygienic poultry sourced daily",
      "Lunch or Dinner flexible slot",
    ],
  },
  {
    id: "plan-salad-monthly",
    name: "Gym & Hospital Microgreen Salad Monthly Plan (26 Days)",
    category: "meal_plans",
    subCategory: "Monthly Meal Plans",
    dietaryType: "veg",
    priceInr: 2490,
    planDuration: "monthly",
    planDays: 26,
    audienceTags: ["Gym Members", "Hospitals", "Health Dieticians"],
    badge: "Dietician Approved",
    description:
      "Daily rotating bowl from our 6 marinated microgreen sprout salads—ideal for hospital patients, gym diets & clinics.",
    includes: [
      "26 Fresh Microgreen & Sprout Bowls",
      "Rotate all 6 flavors & marinades",
      "Macro & calorie label on every box",
    ],
  },

  // ==========================================================
  // 3. MICROGREEN SPROUT SALADS (6 Varieties with Marinades)
  //    For Hospitals, Gyms & Health Dieticians
  // ==========================================================
  {
    id: "salad-lemon-herb",
    name: "Zesty Lemon-Herb & Olive Oil Sprout Bowl",
    category: "microgreen_salads",
    subCategory: "Hospital & Dietician Salads",
    dietaryType: "vegan",
    priceInr: 110,
    audienceTags: ["Hospitals", "Health Dieticians", "Gym"],
    badge: "Variety 1 of 6",
    calories: "240 kcal",
    protein: "16g Protein",
    marinationOrNote: "Cold-pressed olive oil, fresh lemon zest, oregano & crushed rock salt marination",
    description:
      "Triple-washed moong, alfalfa, and methi sprouts topped with sunflower microgreens in an easy-to-digest lemon vinaigrette.",
    includes: [
      "Steamed Moong, Alfalfa & Fenugreek Sprouts",
      "Fresh Sunflower & Mustard Microgreens",
      "Diced Cucumber, Bell Peppers & Pomegranate",
      "Cold-Pressed Olive Oil & Lemon-Herb Dressing",
    ],
  },
  {
    id: "salad-garlic-pepper",
    name: "Roasted Garlic & Cracked Pepper Protein Salad",
    category: "microgreen_salads",
    subCategory: "Gym & High-Protein Salads",
    dietaryType: "vegan",
    priceInr: 130,
    audienceTags: ["Gyms", "Athletes", "Health Dieticians"],
    badge: "Variety 2 of 6",
    calories: "310 kcal",
    protein: "22g Protein",
    marinationOrNote: "Slow-roasted garlic, Tellicherry black pepper & apple cider vinegar marination",
    description:
      "Dense plant-protein power bowl with boiled kabuli chana, soy sprouts, broccoli microgreens, and toasted pumpkin seeds.",
    includes: [
      "Kabuli Chickpea & Soy Bean Sprouts",
      "Broccoli & Radish Microgreens",
      "Roasted Sweet Corn & Steamed Broccoli",
      "Garlic-Pepper Apple Cider Marinade",
    ],
  },
  {
    id: "salad-tandoori-paneer",
    name: "Tandoori Spiced Paneer & Sprout Power Bowl",
    category: "microgreen_salads",
    subCategory: "Gym & High-Protein Salads",
    dietaryType: "veg",
    priceInr: 145,
    audienceTags: ["Gyms", "Health Dieticians", "Office Fitness"],
    badge: "Variety 3 of 6",
    calories: "340 kcal",
    protein: "24g Protein",
    marinationOrNote: "Hung-curd probiotic tandoori spice marination (low fat, zero mayo)",
    description:
      "Grilled low-fat malai paneer cubes tossed with crunchy sprouts and spicy radish microgreens in probiotic hung-curd marinade.",
    includes: [
      "100g Grilled Low-Fat Paneer Cubes",
      "Moong & Moth Bean Sprouts + Red Radish Microgreens",
      "Charred Bell Peppers & Red Cabbage",
      "Probiotic Hung-Curd Tandoori Marination",
    ],
  },
  {
    id: "salad-mint-detox",
    name: "Mint-Coriander Zero-Oil Detox Sprout Bowl",
    category: "microgreen_salads",
    subCategory: "Hospital & Recovery Care",
    dietaryType: "vegan",
    priceInr: 105,
    audienceTags: ["Hospitals", "Patient Recovery", "Dieticians"],
    badge: "Variety 4 of 6",
    calories: "195 kcal",
    protein: "14g Protein",
    marinationOrNote: "Zero-oil fresh mint, coriander, ginger & roasted jeera probiotic marination",
    description:
      "Specially formulated for hospital recovery diets, cardiac/diabetic patients, and clean detox plans—100% oil-free.",
    includes: [
      "Lightly Steamed Green Moong & Matki Sprouts",
      "Wheatgrass & Coriander Microgreens",
      "Grated Carrot, Beetroot & Amla Bits",
      "Zero-Oil Mint-Jeera Refreshing Dressing",
    ],
  },
  {
    id: "salad-chicken-mustard",
    name: "Honey-Mustard & Sesame Grilled Chicken Sprout Salad",
    category: "microgreen_salads",
    subCategory: "Non-Veg Gym Recovery",
    dietaryType: "non_veg",
    priceInr: 175,
    audienceTags: ["Gyms", "Bodybuilders", "High Protein Non-Veg"],
    badge: "Variety 5 of 6",
    calories: "390 kcal",
    protein: "34g Protein",
    marinationOrNote: "Kasundi honey-mustard, toasted white sesame & rosemary chicken marination",
    description:
      "Lean 140g herb-grilled chicken breast paired with mixed microgreen sprouts for post-workout muscle recovery.",
    includes: [
      "140g Herb-Grilled Chicken Breast Strips",
      "Mixed Sprouts + Pea Shoot & Broccoli Microgreens",
      "Cherry Tomatoes, Lettuce & Toasted Sesame",
      "Honey-Mustard Marinade (Sugar-Free Option Available)",
    ],
  },
  {
    id: "salad-mediterranean-feta",
    name: "Mediterranean Balsamic & Feta Microgreen Medley",
    category: "microgreen_salads",
    subCategory: "Dietician Gourmet Salads",
    dietaryType: "veg",
    priceInr: 155,
    audienceTags: ["Health Dieticians", "Gyms", "Executive Wellness"],
    badge: "Variety 6 of 6",
    calories: "290 kcal",
    protein: "18g Protein",
    marinationOrNote: "Aged balsamic vinegar, crushed sweet basil & cold-pressed olive marination",
    description:
      "Antioxidant-rich red cabbage & beet microgreens, crumbled feta, olives, and quinoa-sprout crunch.",
    includes: [
      "Red Cabbage, Beet & Amaranth Microgreens",
      "Quinoa & Green Moong Sprouts",
      "Crumbled Feta Cheese, Black Olives & Cucumber",
      "Aged Balsamic-Basil Glaze Marination",
    ],
  },

  // ==========================================================
  // 4. SNACKS: SAMOSAS (6 Varieties), PAV BHAJI, WHITE & GREEN PASTAS
  // ==========================================================
  {
    id: "samosa-punjabi-aloo",
    name: "Classic Punjabi Aloo-Matar Samosa (2 pcs)",
    category: "samosas",
    subCategory: "6 Artisan Samosa Varieties",
    dietaryType: "veg",
    priceInr: 40,
    audienceTags: ["Tea-Time", "Students", "Office Snacks"],
    badge: "Variety 1 of 6",
    description:
      "Golden flaky pastry stuffed with roasted coriander-spiced potatoes, green peas, and cashews. Served with tamarind & mint chutneys.",
    includes: ["2 Crispy Punjabi Samosas", "Tamarind Date Chutney", "Spicy Mint Chutney"],
  },
  {
    id: "samosa-corn-cheese",
    name: "Crispy Sweet Corn & Melted Cheese Samosa (2 pcs)",
    category: "samosas",
    subCategory: "6 Artisan Samosa Varieties",
    dietaryType: "veg",
    priceInr: 60,
    audienceTags: ["School Kids", "College Favorite", "Kitty Party"],
    badge: "Variety 2 of 6",
    description:
      "Crunchy samosa pockets filled with sweet golden corn, mozzarella-cheddar blend, jalapeños, and Italian herbs.",
    includes: ["2 Corn & Cheese Samosas", "Mint-Mayo Dip"],
  },
  {
    id: "samosa-chicken-keema",
    name: "Mughlai Chicken Keema Samosa (2 pcs)",
    category: "samosas",
    subCategory: "6 Artisan Samosa Varieties",
    dietaryType: "non_veg",
    priceInr: 80,
    audienceTags: ["Non-Veg Snacks", "Evening Cravings"],
    badge: "Variety 3 of 6",
    description:
      "Slow-cooked minced chicken infused with whole garam masala, mint, and caramelized onions inside crisp flaky crust.",
    includes: ["2 Chicken Keema Samosas", "Garlic-Mint Dip"],
  },
  {
    id: "samosa-paneer-peri",
    name: "Peri-Peri Paneer Tikka Samosa (2 pcs)",
    category: "samosas",
    subCategory: "6 Artisan Samosa Varieties",
    dietaryType: "veg",
    priceInr: 70,
    audienceTags: ["Youth Favorite", "Kitty Party"],
    badge: "Variety 4 of 6",
    description:
      "Smoky tandoori paneer cubes tossed with fiery peri-peri seasoning and bell peppers in a crispy triangular shell.",
    includes: ["2 Peri-Peri Paneer Samosas", "Cool Mint Chutney"],
  },
  {
    id: "samosa-chinese-noodle",
    name: "Schezwan Veg Noodle Samosa (2 pcs)",
    category: "samosas",
    subCategory: "6 Artisan Samosa Varieties",
    dietaryType: "veg",
    priceInr: 55,
    audienceTags: ["College Students", "Indo-Chinese"],
    badge: "Variety 5 of 6",
    description:
      "Street-style fusion samosa stuffed with wok-tossed Hakka noodles, cabbage, carrots, and house Schezwan sauce.",
    includes: ["2 Chinese Noodle Samosas", "House Schezwan Dip"],
  },
  {
    id: "samosa-dryfruit-mawa",
    name: "Heritage Dry-Fruit & Khoya Mawa Samosa (2 pcs)",
    category: "samosas",
    subCategory: "6 Artisan Samosa Varieties",
    dietaryType: "veg",
    priceInr: 75,
    audienceTags: ["Festive Sweet", "Kitty Party"],
    badge: "Variety 6 of 6",
    description:
      "Royal sweet samosa filled with cardamom-scented khoya, roasted almonds, pistachios, cashews, and saffron glaze.",
    includes: ["2 Sweet Dry-Fruit Mawa Samosas", "Saffron-Pistachio Garnish"],
  },

  // Pav Bhaji
  {
    id: "pavbhaji-butter",
    name: "Mumbai-Style Amul Butter Pav Bhaji",
    category: "pav_bhaji",
    subCategory: "Butter Pav Bhaji",
    dietaryType: "veg",
    priceInr: 100,
    audienceTags: ["Evening Favorite", "Family", "Students"],
    badge: "Classic",
    description:
      "Slow-mashed spiced vegetable bhaji simmered in generous Amul butter, served with 2 toasted butter pavs, onion, and lemon.",
    includes: ["Rich Butter Bhaji (300g)", "2 Toasted Amul Butter Pavs", "Chopped Onion & Lemon"],
  },
  {
    id: "pavbhaji-cheese",
    name: "Loaded Cheese Butter Pav Bhaji",
    category: "pav_bhaji",
    subCategory: "Butter Pav Bhaji",
    dietaryType: "veg",
    priceInr: 130,
    audienceTags: ["Kids & Youth", "Cheese Lovers"],
    badge: "Extra Cheese",
    description:
      "Our signature butter bhaji crowned with freshly grated mozzarella & cheddar cheese plus 2 crisp toasted butter pavs.",
    includes: ["Cheese-Loaded Bhaji (300g)", "2 Toasted Butter Pavs", "Onion & Lemon"],
  },
  {
    id: "pavbhaji-jain",
    name: "Jain No-Onion No-Garlic Pav Bhaji",
    category: "pav_bhaji",
    subCategory: "Butter Pav Bhaji",
    dietaryType: "jain",
    priceInr: 110,
    audienceTags: ["Jain Friendly", "Pure Veg"],
    badge: "Jain Special",
    description:
      "Prepared in dedicated clean utensils with raw banana, cauliflower, peas, tomatoes & aromatic spices—zero onion or garlic.",
    includes: ["Jain Butter Bhaji", "2 Toasted Butter Pavs", "Lemon Wedge"],
  },

  // White & Green Pastas
  {
    id: "pasta-white-veg",
    name: "Creamy White Sauce Alfredo Pasta (Veg)",
    category: "pastas",
    subCategory: "White & Green Pastas",
    dietaryType: "veg",
    priceInr: 140,
    audienceTags: ["Students", "Kitty Party", "Dinner Snack"],
    badge: "White Sauce",
    description:
      "Al dente penne tossed in velvety roasted-garlic parmesan cream sauce with broccoli, sweet corn, olives, and bell peppers.",
    includes: ["Penne in Creamy Alfredo", "Exotic Veggies & Olives", "2 Herb Garlic Bread Slices"],
  },
  {
    id: "pasta-white-chicken",
    name: "Creamy White Sauce Alfredo Pasta (Chicken)",
    category: "pastas",
    subCategory: "White & Green Pastas",
    dietaryType: "non_veg",
    priceInr: 180,
    audienceTags: ["Non-Veg", "High Protein", "Evening Meal"],
    badge: "White Sauce Non-Veg",
    description:
      "Herb-seared chicken breast strips folded into rich parmesan white sauce penne with garlic bread on the side.",
    includes: ["Herb Chicken & Penne Alfredo", "Broccoli & Olives", "2 Herb Garlic Bread Slices"],
  },
  {
    id: "pasta-green-veg",
    name: "Basil Pesto & Spinach Green Sauce Pasta (Veg)",
    category: "pastas",
    subCategory: "White & Green Pastas",
    dietaryType: "veg",
    priceInr: 150,
    audienceTags: ["Health Conscious", "Kitty Party"],
    badge: "Green Sauce",
    description:
      "Vibrant emerald pasta made from fresh sweet basil, baby spinach, roasted cashews, garlic, and extra virgin olive oil.",
    includes: ["Penne in Fresh Basil-Spinach Pesto", "Cherry Tomatoes & Sweet Corn", "2 Garlic Bread Slices"],
  },
  {
    id: "pasta-green-chicken",
    name: "Basil Pesto & Spinach Green Sauce Pasta (Chicken)",
    category: "pastas",
    subCategory: "White & Green Pastas",
    dietaryType: "non_veg",
    priceInr: 190,
    audienceTags: ["Gym & Wellness", "Non-Veg"],
    badge: "Green Sauce Non-Veg",
    description:
      "High-protein grilled chicken tossed in house-ground basil & spinach pesto sauce with parmesan crumble.",
    includes: ["Grilled Chicken & Penne Pesto", "Parmesan & Roasted Cashews", "2 Garlic Bread Slices"],
  },

  // ==========================================================
  // 5. COLD DRINKS (Different Flavors & ml Sizes)
  // ==========================================================
  {
    id: "drink-masala-shikanji",
    name: "Heritage Masala Nimbu Shikanji",
    category: "cold_drinks",
    subCategory: "Chilled Beverages (200ml – 1L)",
    dietaryType: "vegan",
    priceInr: 25,
    audienceTags: ["All Meals", "Summer Cooler"],
    badge: "5 Sizes",
    description:
      "Freshly squeezed lemons with roasted cumin, black salt, mint, and chilled sparkling water.",
    includes: ["Select size: 200ml, 300ml, 500ml, 750ml, or 1000ml"],
    drinkSizes: [
      { ml: 200, label: "200 ml", priceInr: 25 },
      { ml: 300, label: "300 ml", priceInr: 35 },
      { ml: 500, label: "500 ml", priceInr: 55 },
      { ml: 750, label: "750 ml", priceInr: 75 },
      { ml: 1000, label: "1000 ml (1L)", priceInr: 95 },
    ],
  },
  {
    id: "drink-mint-mojito",
    name: "Virgin Mint & Lime Mojito Cooler",
    category: "cold_drinks",
    subCategory: "Chilled Beverages (200ml – 1L)",
    dietaryType: "vegan",
    priceInr: 35,
    audienceTags: ["Snacks Pairing", "Kitty Party"],
    badge: "5 Sizes",
    description:
      "Crushed garden mint, zesty lime wedges, cane sugar syrup, and sparkling fizz served ice-cold.",
    includes: ["Select size: 200ml, 300ml, 500ml, 750ml, or 1000ml"],
    drinkSizes: [
      { ml: 200, label: "200 ml", priceInr: 35 },
      { ml: 300, label: "300 ml", priceInr: 49 },
      { ml: 500, label: "500 ml", priceInr: 75 },
      { ml: 750, label: "750 ml", priceInr: 105 },
      { ml: 1000, label: "1000 ml (1L)", priceInr: 135 },
    ],
  },
  {
    id: "drink-mango-fizz",
    name: "Alphonso Mango Tropical Fizz",
    category: "cold_drinks",
    subCategory: "Chilled Beverages (200ml – 1L)",
    dietaryType: "vegan",
    priceInr: 35,
    audienceTags: ["School Kids", "Family Favorite"],
    badge: "5 Sizes",
    description:
      "Ratnagiri Alphonso mango nectar blended into crisp chilled soda for an uplifting fruity refreshment.",
    includes: ["Select size: 200ml, 300ml, 500ml, 750ml, or 1000ml"],
    drinkSizes: [
      { ml: 200, label: "200 ml", priceInr: 35 },
      { ml: 300, label: "300 ml", priceInr: 49 },
      { ml: 500, label: "500 ml", priceInr: 75 },
      { ml: 750, label: "750 ml", priceInr: 105 },
      { ml: 1000, label: "1000 ml (1L)", priceInr: 135 },
    ],
  },
  {
    id: "drink-kokum-jeera",
    name: "Konkan Kokum Jeera Sparkler",
    category: "cold_drinks",
    subCategory: "Chilled Beverages (200ml – 1L)",
    dietaryType: "vegan",
    priceInr: 30,
    audienceTags: ["Coastal Special", "Digestive Cooler"],
    badge: "5 Sizes",
    description:
      "Authentic Palghar-Konkan kokum concentrate infused with toasted jeera and sparkling soda—a cooling digestive.",
    includes: ["Select size: 200ml, 300ml, 500ml, 750ml, or 1000ml"],
    drinkSizes: [
      { ml: 200, label: "200 ml", priceInr: 30 },
      { ml: 300, label: "300 ml", priceInr: 45 },
      { ml: 500, label: "500 ml", priceInr: 65 },
      { ml: 750, label: "750 ml", priceInr: 90 },
      { ml: 1000, label: "1000 ml (1L)", priceInr: 115 },
    ],
  },
  {
    id: "drink-classic-cola",
    name: "Classic Chilled Masala Cola",
    category: "cold_drinks",
    subCategory: "Chilled Beverages (200ml – 1L)",
    dietaryType: "vegan",
    priceInr: 25,
    audienceTags: ["Snacks Pairing", "Party Pack"],
    badge: "5 Sizes",
    description:
      "Ice-cold fizzy cola served straight or with a punchy chaat-masala & lemon twist.",
    includes: ["Select size: 200ml, 300ml, 500ml, 750ml, or 1000ml"],
    drinkSizes: [
      { ml: 200, label: "200 ml", priceInr: 25 },
      { ml: 300, label: "300 ml", priceInr: 35 },
      { ml: 500, label: "500 ml", priceInr: 50 },
      { ml: 750, label: "750 ml", priceInr: 70 },
      { ml: 1000, label: "1000 ml (1L)", priceInr: 90 },
    ],
  },
  {
    id: "drink-heritage-lassi",
    name: "Kesar-Rose Sweet Heritage Lassi",
    category: "cold_drinks",
    subCategory: "Chilled Beverages (200ml – 1L)",
    dietaryType: "veg",
    priceInr: 40,
    audienceTags: ["Thali Pairing", "Kids & Family"],
    badge: "5 Sizes",
    description:
      "Thick farm-fresh churned dahi lassi kissed with saffron, organic rosewater, and crushed pistachios.",
    includes: ["Select size: 200ml, 300ml, 500ml, 750ml, or 1000ml"],
    drinkSizes: [
      { ml: 200, label: "200 ml", priceInr: 40 },
      { ml: 300, label: "300 ml", priceInr: 55 },
      { ml: 500, label: "500 ml", priceInr: 85 },
      { ml: 750, label: "750 ml", priceInr: 120 },
      { ml: 1000, label: "1000 ml (1L)", priceInr: 155 },
    ],
  },
];

// ==========================================================
// KITTY PARTY SELF-CREATE MENU PLANNER DISH POOLS
// ==========================================================
export interface KittyDishOption {
  id: string;
  name: string;
  course: "Starters & Samosas" | "Main Course" | "Pastas & Pav Bhaji" | "Microgreen Salads" | "Desserts";
  dietaryType: "veg" | "non_veg";
  perPlateInr: number;
}

export const KITTY_PARTY_DISHES: KittyDishOption[] = [
  // Starters
  { id: "kp-samosa-cheese", name: "Corn & Cheese Samosa Platter", course: "Starters & Samosas", dietaryType: "veg", perPlateInr: 45 },
  { id: "kp-samosa-paneer", name: "Peri-Peri Paneer Tikka Samosa", course: "Starters & Samosas", dietaryType: "veg", perPlateInr: 50 },
  { id: "kp-hara-bhara", name: "Hara Bhara Kebab with Mint Dip", course: "Starters & Samosas", dietaryType: "veg", perPlateInr: 55 },
  { id: "kp-samosa-keema", name: "Mughlai Chicken Keema Samosa", course: "Starters & Samosas", dietaryType: "non_veg", perPlateInr: 65 },
  { id: "kp-chicken-tikka", name: "Charcoal Chicken Malai Tikka", course: "Starters & Samosas", dietaryType: "non_veg", perPlateInr: 95 },
  // Pastas & Pav Bhaji
  { id: "kp-pavbhaji", name: "Live-Style Amul Butter Pav Bhaji", course: "Pastas & Pav Bhaji", dietaryType: "veg", perPlateInr: 85 },
  { id: "kp-white-pasta-veg", name: "Creamy White Alfredo Pasta (Veg)", course: "Pastas & Pav Bhaji", dietaryType: "veg", perPlateInr: 90 },
  { id: "kp-green-pasta-veg", name: "Basil Spinach Pesto Pasta (Veg)", course: "Pastas & Pav Bhaji", dietaryType: "veg", perPlateInr: 95 },
  { id: "kp-white-pasta-chk", name: "Creamy Alfredo Chicken Pasta", course: "Pastas & Pav Bhaji", dietaryType: "non_veg", perPlateInr: 120 },
  // Salads
  { id: "kp-salad-lemon", name: "Lemon-Herb Microgreen Sprout Bowl", course: "Microgreen Salads", dietaryType: "veg", perPlateInr: 60 },
  { id: "kp-salad-feta", name: "Mediterranean Balsamic Feta Salad", course: "Microgreen Salads", dietaryType: "veg", perPlateInr: 75 },
  { id: "kp-salad-chk", name: "Honey-Mustard Chicken Sprout Salad", course: "Microgreen Salads", dietaryType: "non_veg", perPlateInr: 95 },
  // Main Course
  { id: "kp-paneer-pulao", name: "Shahi Paneer + Dal Makhani + Pulao + Butter Roti", course: "Main Course", dietaryType: "veg", perPlateInr: 140 },
  { id: "kp-veg-biryani", name: "Subz Dum Biryani + Boondi Raita", course: "Main Course", dietaryType: "veg", perPlateInr: 120 },
  { id: "kp-chicken-biryani", name: "Heritage Chicken Dum Biryani + Raita", course: "Main Course", dietaryType: "non_veg", perPlateInr: 165 },
  { id: "kp-chicken-feast", name: "Chicken Sukha + Masala Gravy + Butter Roti + Rice", course: "Main Course", dietaryType: "non_veg", perPlateInr: 175 },
  // Desserts
  { id: "kp-gulab-jamun", name: "Warm Saffron Gulab Jamun (2 pcs)", course: "Desserts", dietaryType: "veg", perPlateInr: 40 },
  { id: "kp-mawa-samosa", name: "Dry-Fruit Khoya Mawa Sweet Samosa", course: "Desserts", dietaryType: "veg", perPlateInr: 50 },
];
