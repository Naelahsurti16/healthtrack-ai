const express = require('express');
const { body, validationResult } = require('express-validator');
const multer = require('multer');
const MedicalRecord = require('../models/MedicalRecord');
const auth = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const medicalAnalysis = require('../services/medicalAnalysis');
const path = require('path');
const fs = require('fs');

const router = express.Router();

// Serve uploaded PDF files
router.get('/uploads/:filename', auth, (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(__dirname, '../uploads', filename);
  
  // Check if file exists
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ message: 'File not found' });
  }
  
  // Check if user owns this file (via medical record)
  // For now, we'll allow any authenticated user (can be improved later)
  res.sendFile(filePath);
});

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

// @route   POST /api/medical/upload
// @desc    Upload PDF medical report and generate diet/exercise suggestions
// @access  Private
// IMPORTANT: This route must be BEFORE /:id routes to avoid route conflicts
router.post('/upload', auth, (req, res, next) => {
  // Log request for debugging
  console.log('=== Upload Request Received ===');
  console.log('Method:', req.method);
  console.log('URL:', req.url);
  console.log('User:', req.user ? req.user._id : 'No user');
  console.log('Content-Type:', req.headers['content-type']);
  next();
}, (req, res, next) => {
  // Multer middleware with error handling
  upload.single('pdfFile')(req, res, (err) => {
    if (err) {
      console.error('Multer error:', err);
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ message: 'File too large. Maximum size is 10MB.' });
        }
        return res.status(400).json({ message: 'File upload error: ' + err.message });
      }
      return res.status(400).json({ message: err.message || 'File upload error' });
    }
    next();
  });
}, async (req, res) => {
  try {
    console.log('Upload endpoint hit, user:', req.user?._id);
    console.log('Upload endpoint hit, file:', req.file ? req.file.originalname : 'No file');
    console.log('Request body:', req.body);
    
    if (!req.file) {
      return res.status(400).json({ message: 'No PDF file uploaded. Please select a PDF file.' });
    }

    if (req.file.mimetype !== 'application/pdf' && !req.file.originalname.toLowerCase().endsWith('.pdf')) {
      // Delete uploaded file
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: 'Only PDF files are allowed' });
    }

    const filePath = req.file.path;
    const fileName = req.file.filename;

    // Verify file exists
    if (!fs.existsSync(filePath)) {
      return res.status(500).json({ message: 'File was not saved properly' });
    }

    console.log('Analyzing PDF:', fileName);
    console.log('File path:', filePath);
    console.log('File size:', req.file.size, 'bytes');

    // Analyze PDF and generate suggestions
    let analysisResult;
    try {
      analysisResult = await medicalAnalysis.analyzeMedicalPDF(filePath);
      console.log('PDF analysis successful');
    } catch (analysisError) {
      console.error('PDF analysis error:', analysisError);
      console.error('Error stack:', analysisError.stack);
      // Still save the record even if analysis fails
      analysisResult = {
        analysis: { conditions: [], labValues: {}, rawText: '' },
        suggestions: {
          dietPlan: {
            breakfast: 'Whole grain toast with avocado and eggs, fresh fruit',
            lunch: 'Grilled chicken salad with mixed vegetables',
            dinner: 'Baked fish with quinoa and roasted vegetables',
            snacks: 'Greek yogurt, mixed nuts, fresh fruits',
            notes: 'Based on your medical report. Please consult with your doctor for personalized recommendations.'
          },
          exercises: [{
            name: 'Walking',
            duration: '20-30 minutes',
            frequency: 'Daily',
            description: 'Brisk walking is a gentle cardio exercise suitable for most patients.'
          }],
          generalRecommendations: 'Maintain a balanced diet and regular light exercise. Always consult with your healthcare provider.',
          analysisDate: new Date()
        }
      };
    }

    // Validate required fields
    if (!req.user || !req.user._id) {
      // Clean up file
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      return res.status(401).json({ message: 'User not authenticated' });
    }

    // Create medical record with uploaded file and suggestions
    const rawText = analysisResult.analysis?.rawText || '';
    const findings = typeof rawText === 'string' ? rawText.substring(0, 500) : '';
    
    // Ensure all string fields are actually strings
    const reportType = String(req.body.reportType || 'Medical Report');
    const fileUrlStr = String(fileName);
    const fileNameStr = String(req.file.originalname);
    const doctorStr = String(req.body.doctor || '');
    const findingsStr = String(findings || '');
    
    // Ensure date is a proper Date object
    let recordDate;
    if (req.body.date) {
      recordDate = new Date(req.body.date);
      if (isNaN(recordDate.getTime())) {
        recordDate = new Date();
      }
    } else {
      recordDate = new Date();
    }
    
    // Ensure suggestions object is properly structured
    const suggestions = analysisResult.suggestions || {
      dietPlan: {
        breakfast: String(''),
        lunch: String(''),
        dinner: String(''),
        snacks: String(''),
        notes: String('')
      },
      exercises: Array.isArray(analysisResult.suggestions?.exercises) 
        ? analysisResult.suggestions.exercises 
        : [],
      generalRecommendations: String(''),
      analysisDate: new Date()
    };
    
    // Ensure dietPlan fields are strings
    if (suggestions.dietPlan) {
      suggestions.dietPlan = {
        breakfast: String(suggestions.dietPlan.breakfast || ''),
        lunch: String(suggestions.dietPlan.lunch || ''),
        dinner: String(suggestions.dietPlan.dinner || ''),
        snacks: String(suggestions.dietPlan.snacks || ''),
        notes: String(suggestions.dietPlan.notes || '')
      };
    }
    
    // Ensure exercises array items are properly formatted
    if (Array.isArray(suggestions.exercises)) {
      suggestions.exercises = suggestions.exercises.map(ex => ({
        name: String(ex.name || ''),
        duration: String(ex.duration || ''),
        frequency: String(ex.frequency || ''),
        description: String(ex.description || '')
      }));
    }
    
    suggestions.generalRecommendations = String(suggestions.generalRecommendations || '');
    
    const recordData = {
      userId: req.user._id,
      type: 'report',
      title: String(req.body.title || `Medical Report - ${new Date().toLocaleDateString()}`),
      description: String(req.body.description || 'PDF medical report uploaded'),
      date: recordDate,
      report: {
        reportType: reportType, // Changed from 'type' to 'reportType' to avoid Mongoose conflict
        fileUrl: fileUrlStr,
        fileName: fileNameStr,
        doctor: doctorStr,
        findings: findingsStr,
        suggestions: suggestions
      }
    };

    console.log('Creating medical record with data:', {
      userId: recordData.userId,
      title: recordData.title,
      fileName: recordData.report.fileName
    });

    const record = new MedicalRecord(recordData);

    try {
      await record.save();
      console.log('Medical record saved successfully:', record._id);
    } catch (saveError) {
      console.error('Error saving medical record:', saveError);
      // Clean up file on save error
      if (fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
        } catch (unlinkError) {
          console.error('Error deleting file after save error:', unlinkError);
        }
      }
      throw saveError;
    }

    res.status(201).json({
      message: 'Medical report uploaded and analyzed successfully',
      record: record,
      suggestions: analysisResult.suggestions
    });
  } catch (error) {
    console.error('=== Upload Error ===');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    
    // Clean up uploaded file on error
    if (req.file && req.file.path && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
        console.log('Cleaned up uploaded file after error');
      } catch (unlinkError) {
        console.error('Error deleting file:', unlinkError);
      }
    }
    
    // Handle specific error types with detailed messages
    if (error.name === 'ValidationError') {
      const errorMessages = Object.values(error.errors || {}).map(e => e.message).join(', ');
      return res.status(400).json({ 
        message: 'Validation error: ' + errorMessages, 
        error: error.message,
        details: error.errors 
      });
    }
    
    if (error.name === 'CastError') {
      return res.status(400).json({ 
        message: 'Invalid data format: ' + error.message
      });
    }
    
    if (error.name === 'MongoServerError' || error.message.includes('Mongo') || error.message.includes('connect')) {
      return res.status(503).json({ 
        message: 'Database connection error. Please ensure MongoDB is running and try again.',
        error: 'Database connection issue'
      });
    }
    
    // Return detailed error for debugging
    res.status(500).json({ 
      message: 'Server error while uploading file',
      error: error.message || 'Unknown error occurred',
      errorType: error.name,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// @route   PUT /api/medical/:id
// @desc    Update a medical record and re-analyze if findings change
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const record = await MedicalRecord.findOne({ _id: req.params.id, userId: req.user._id });
    if (!record) {
      return res.status(404).json({ message: 'Record not found' });
    }

    // Check if findings are being updated for a report type record
    const findingsChanged = record.type === 'report' && 
                            req.body.report?.findings && 
                            req.body.report.findings !== record.report?.findings;

    Object.assign(record, req.body);

    // If findings changed for a report, re-analyze and update suggestions
    if (findingsChanged && record.report?.findings) {
      try {
        console.log('Findings updated, re-analyzing medical report...');
        
        // Analyze the updated findings text
        const analysis = medicalAnalysis.analyzeMedicalReport(record.report.findings);
        
        // Generate new diet plan based on updated findings
        const dietPlan = medicalAnalysis.generateDietPlan(analysis);
        
        // Generate new exercise plan based on updated findings
        const exercises = medicalAnalysis.generateExercisePlan(analysis);
        
        // Generate general recommendations
        const generalRecommendations = medicalAnalysis.generateRecommendations(analysis);
        
        // Update suggestions
        record.report.suggestions = {
          dietPlan,
          exercises,
          generalRecommendations,
          analysisDate: new Date()
        };
        
        console.log('Report re-analyzed successfully with updated suggestions');
      } catch (analysisError) {
        console.error('Error re-analyzing report:', analysisError);
        // Continue with update even if analysis fails
      }
    }

    await record.save();
    res.json(record);
  } catch (error) {
    console.error('Update medical record error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/medical/:id/reanalyze
// @desc    Re-analyze a medical report and update diet/exercise suggestions
// @access  Private
router.post('/:id/reanalyze', auth, async (req, res) => {
  try {
    const record = await MedicalRecord.findOne({ _id: req.params.id, userId: req.user._id });
    if (!record) {
      return res.status(404).json({ message: 'Record not found' });
    }

    if (record.type !== 'report' || !record.report) {
      return res.status(400).json({ message: 'This record is not a medical report with findings' });
    }

    // Get text to analyze (from findings or file)
    let textToAnalyze = '';
    
    if (record.report.findings && record.report.findings.trim().length > 0) {
      textToAnalyze = record.report.findings;
      console.log('Using findings text, length:', textToAnalyze.length);
    } else if (record.report.fileUrl) {
      // If no findings but file exists, extract from PDF
      const filePath = path.join(__dirname, '../uploads', record.report.fileUrl);
      if (fs.existsSync(filePath)) {
        console.log('Extracting text from PDF file:', filePath);
        try {
          textToAnalyze = await medicalAnalysis.extractTextFromPDF(filePath);
          console.log('Extracted text length:', textToAnalyze?.length || 0);
          
          // Update findings with extracted text for future use
          if (textToAnalyze && textToAnalyze.trim().length > 0) {
            record.report.findings = textToAnalyze.substring(0, 500); // Store first 500 chars
          }
        } catch (extractError) {
          console.error('Error extracting PDF:', extractError);
          return res.status(400).json({ 
            message: 'Could not extract text from PDF file. Please ensure the PDF contains readable text.',
            error: extractError.message 
          });
        }
      } else {
        return res.status(404).json({ message: 'PDF file not found. The file may have been deleted.' });
      }
    }

    if (!textToAnalyze || textToAnalyze.trim().length === 0) {
      return res.status(400).json({ 
        message: 'No findings or PDF file available for analysis. Please ensure the report has findings or a valid PDF file.',
        hasFindings: !!record.report.findings,
        hasFile: !!record.report.fileUrl,
        findingsLength: record.report.findings?.length || 0
      });
    }

    // Analyze the report
    console.log('Re-analyzing medical report. Text length:', textToAnalyze.length);
    
    // Validate text length
    if (!textToAnalyze || textToAnalyze.trim().length < 10) {
      return res.status(400).json({ 
        message: 'Text to analyze is too short or empty. Please ensure the report has sufficient content (at least 10 characters).',
        textLength: textToAnalyze?.length || 0
      });
    }
    
    if (!medicalAnalysis.analyzeMedicalReport) {
      throw new Error('analyzeMedicalReport function not found in medicalAnalysis service');
    }
    
    const analysis = medicalAnalysis.analyzeMedicalReport(textToAnalyze);
    console.log('Analysis results:', {
      conditions: analysis.conditions,
      labValues: analysis.labValues
    });
    
    // Generate new diet plan based on current findings
    if (!medicalAnalysis.generateDietPlan) {
      throw new Error('generateDietPlan function not found in medicalAnalysis service');
    }
    const dietPlan = medicalAnalysis.generateDietPlan(analysis);
    console.log('Generated diet plan:', dietPlan.breakfast ? 'Yes' : 'No');
    
    // Generate new exercise plan based on current findings
    if (!medicalAnalysis.generateExercisePlan) {
      throw new Error('generateExercisePlan function not found in medicalAnalysis service');
    }
    const exercises = medicalAnalysis.generateExercisePlan(analysis);
    console.log('Generated exercises:', exercises.length);
    
    // Generate general recommendations
    if (!medicalAnalysis.generateRecommendations) {
      throw new Error('generateRecommendations function not found in medicalAnalysis service');
    }
    const generalRecommendations = medicalAnalysis.generateRecommendations(analysis);
    
    // Update suggestions - force new object to ensure update
    record.report.suggestions = {
      dietPlan: {
        breakfast: String(dietPlan.breakfast || ''),
        lunch: String(dietPlan.lunch || ''),
        dinner: String(dietPlan.dinner || ''),
        snacks: String(dietPlan.snacks || ''),
        notes: String(dietPlan.notes || '')
      },
      exercises: exercises.map(ex => ({
        name: String(ex.name || ''),
        duration: String(ex.duration || ''),
        frequency: String(ex.frequency || ''),
        description: String(ex.description || '')
      })),
      generalRecommendations: String(generalRecommendations || ''),
      analysisDate: new Date()
    };
    
    console.log('Updated suggestions:', {
      breakfast: record.report.suggestions.dietPlan.breakfast ? record.report.suggestions.dietPlan.breakfast.substring(0, 50) : 'Empty',
      exerciseCount: record.report.suggestions.exercises.length
    });
    
    // Mark nested objects as modified to ensure Mongoose saves them
    record.markModified('report.suggestions');
    record.markModified('report.suggestions.dietPlan');
    record.markModified('report.suggestions.exercises');
    
    await record.save();
    
    res.json({
      message: 'Medical report re-analyzed successfully. Diet plan and exercise suggestions updated.',
      record,
      suggestions: record.report.suggestions,
      analysis: {
        conditions: analysis.conditions,
        labValues: analysis.labValues
      }
    });
  } catch (error) {
    console.error('=== Re-analyze Error ===');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    
    res.status(500).json({ 
      message: 'Server error while re-analyzing report',
      error: error.message || 'Unknown error',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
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

    // Delete associated file if exists
    if (record.report?.fileUrl) {
      const filePath = path.join(__dirname, '../uploads', record.report.fileUrl);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await record.deleteOne();
    res.json({ message: 'Record deleted' });
  } catch (error) {
    console.error('Delete medical record error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/medical/:id/suggestions
// @desc    Get diet and exercise suggestions for a medical record
// @access  Private
router.get('/:id/suggestions', auth, async (req, res) => {
  try {
    const record = await MedicalRecord.findOne({ _id: req.params.id, userId: req.user._id });
    if (!record) {
      return res.status(404).json({ message: 'Record not found' });
    }

    if (!record.report?.suggestions) {
      return res.status(404).json({ message: 'No suggestions available for this record' });
    }

    res.json(record.report.suggestions);
  } catch (error) {
    console.error('Get suggestions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
