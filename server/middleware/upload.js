const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  try {
    fs.mkdirSync(uploadsDir, { recursive: true });
    console.log('Created uploads directory:', uploadsDir);
  } catch (error) {
    console.error('Error creating uploads directory:', error);
  }
}

// Configure multer for PDF uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Ensure directory exists
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    try {
      // Generate unique filename: timestamp-userId-originalname.pdf
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      // req.user might not be available yet, so we'll set it later in the route
      const userId = (req.user && req.user._id) ? req.user._id.toString() : 'anonymous';
      const ext = path.extname(file.originalname) || '.pdf';
      const fileName = `${userId}-${uniqueSuffix}${ext}`;
      cb(null, fileName);
    } catch (error) {
      cb(error);
    }
  }
});

// File filter - only allow PDFs
const fileFilter = (req, file, cb) => {
  try {
    const isPDF = file.mimetype === 'application/pdf' || 
                  path.extname(file.originalname).toLowerCase() === '.pdf';
    if (isPDF) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed!'), false);
    }
  } catch (error) {
    cb(error);
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: fileFilter
});

module.exports = { upload };
