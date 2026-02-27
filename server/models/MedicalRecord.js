const mongoose = require('mongoose');

const medicalRecordSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: ['medication', 'vaccination', 'report', 'checkup', 'symptom']
  },
  title: {
    type: String,
    required: true
  },
  description: String,
  date: {
    type: Date,
    required: true
  },
  // For medications
  medication: {
    name: String,
    dosage: String,
    frequency: String,
    startDate: Date,
    endDate: Date,
    reminders: [{
      time: String, // HH:MM format
      enabled: Boolean
    }]
  },
  // For vaccinations
  vaccination: {
    name: String,
    dose: String,
    nextDueDate: Date,
    provider: String
  },
  // For reports
  report: {
    reportType: String, // lab report, scan, etc. (renamed from 'type' to avoid Mongoose conflict)
    fileUrl: String,
    fileName: String,
    doctor: String,
    findings: String,
    // AI-generated suggestions
    suggestions: {
      dietPlan: {
        breakfast: String,
        lunch: String,
        dinner: String,
        snacks: String,
        notes: String
      },
      exercises: [{
        name: String,
        duration: String, // e.g., "15 minutes"
        frequency: String, // e.g., "3 times per week"
        description: String
      }],
      generalRecommendations: String,
      analysisDate: Date
    }
  },
  // For checkups
  checkup: {
    type: String,
    doctor: String,
    notes: String,
    nextAppointment: Date
  },
  // For symptoms
  symptom: {
    severity: { type: Number, min: 1, max: 10 },
    duration: String,
    notes: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

medicalRecordSchema.index({ userId: 1, date: -1 });
medicalRecordSchema.index({ userId: 1, type: 1 });

module.exports = mongoose.model('MedicalRecord', medicalRecordSchema);
