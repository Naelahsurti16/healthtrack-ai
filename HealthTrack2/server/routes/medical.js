const express = require('express');
const { body, validationResult } = require('express-validator');
const MedicalRecord = require('../models/MedicalRecord');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/medical
// @desc    Create a medical record
// @access  Private
router.post('/', auth, [
  body('type').notEmpty(),
  body('title').notEmpty(),
  body('date').isISO8601()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const record = new MedicalRecord({
      userId: req.user._id,
      ...req.body
    });

    await record.save();
    res.status(201).json(record);
  } catch (error) {
    console.error('Create medical record error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/medical
// @desc    Get medical records
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { type } = req.query;
    let query = { userId: req.user._id };
    if (type) query.type = type;

    const records = await MedicalRecord.find(query).sort({ date: -1 });
    res.json(records);
  } catch (error) {
    console.error('Get medical records error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/medical/upcoming
// @desc    Get upcoming appointments and reminders
// @access  Private
router.get('/upcoming', auth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 30);

    const upcoming = await MedicalRecord.find({
      userId: req.user._id,
      $or: [
        { 'checkup.nextAppointment': { $gte: today, $lte: futureDate } },
        { 'vaccination.nextDueDate': { $gte: today, $lte: futureDate } },
        { 'medication.endDate': { $gte: today, $lte: futureDate } }
      ]
    }).sort({ date: 1 });

    res.json(upcoming);
  } catch (error) {
    console.error('Get upcoming medical records error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/medical/:id
// @desc    Update a medical record
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const record = await MedicalRecord.findOne({ _id: req.params.id, userId: req.user._id });
    if (!record) {
      return res.status(404).json({ message: 'Record not found' });
    }

    Object.assign(record, req.body);
    await record.save();
    res.json(record);
  } catch (error) {
    console.error('Update medical record error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/medical/:id
// @desc    Delete a medical record
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const record = await MedicalRecord.findOne({ _id: req.params.id, userId: req.user._id });
    if (!record) {
      return res.status(404).json({ message: 'Record not found' });
    }

    await record.deleteOne();
    res.json({ message: 'Record deleted' });
  } catch (error) {
    console.error('Delete medical record error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
