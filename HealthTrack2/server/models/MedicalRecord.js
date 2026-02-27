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
    type: String, // lab report, scan, etc.
    fileUrl: String,
    doctor: String,
    findings: String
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
