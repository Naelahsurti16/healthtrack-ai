const mongoose = require('mongoose');

const healthDataSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  // Physical Activity
  steps: {
    type: Number,
    min: 0,
    default: 0
  },
  distance: {
    type: Number, // in km
    min: 0,
    default: 0
  },
  activeMinutes: {
    type: Number, // in minutes
    min: 0,
    default: 0
  },
  caloriesBurned: {
    type: Number,
    min: 0,
    default: 0
  },
  // Heart Rate
  heartRate: {
    average: { type: Number, min: 0 },
    resting: { type: Number, min: 0 },
    max: { type: Number, min: 0 },
    measurements: [{
      time: Date,
      value: Number
    }]
  },
  // Sleep
  sleep: {
    duration: { type: Number, min: 0 }, // in hours
    quality: { type: String, enum: ['poor', 'fair', 'good', 'excellent'] },
    bedtime: Date,
    wakeTime: Date,
    deepSleep: { type: Number, min: 0 }, // in hours
    remSleep: { type: Number, min: 0 }, // in hours
    lightSleep: { type: Number, min: 0 } // in hours
  },
  // Nutrition
  waterIntake: {
    type: Number, // in ml
    min: 0,
    default: 0
  },
  caloriesConsumed: {
    type: Number,
    min: 0,
    default: 0
  },
  meals: [{
    name: String,
    calories: Number,
    protein: Number,
    carbs: Number,
    fats: Number,
    fiber: Number,
    sugar: Number,
    sodium: Number,
    quantity: Number,
    unit: String,
    mealType: { type: String, enum: ['breakfast', 'lunch', 'snacks', 'dinner'], default: 'breakfast' },
    time: Date
  }],
  // Mental Health
  mood: {
    type: String,
    enum: ['very-happy', 'happy', 'neutral', 'sad', 'very-sad', 'anxious', 'stressed'],
    default: 'neutral'
  },
  stressLevel: {
    type: Number,
    min: 0,
    max: 10,
    default: 5
  },
  meditationMinutes: {
    type: Number,
    min: 0,
    default: 0
  },
  // Workouts
  workouts: [{
    type: String,
    duration: Number, // in minutes
    calories: Number,
    intensity: { type: String, enum: ['low', 'moderate', 'high'] },
    notes: String,
    time: Date
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for efficient queries
healthDataSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model('HealthData', healthDataSchema);
