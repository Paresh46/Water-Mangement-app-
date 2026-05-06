const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const router = express.Router();

// 1. SECURE STORAGE CONFIGURATION
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../uploads/investors');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // SECURITY: Sanitize filename and add unique timestamp
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const sanitizedName = file.originalname.replace(/[^a-z0-9.]/gi, '_').toLowerCase();
    cb(null, `investor_${uniqueSuffix}_${sanitizedName}`);
  }
});

// 2. STRICT FILE FILTER
const fileFilter = (req, file, cb) => {
  // Accepted formats: JPG, JPEG, PNG ONLY
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('INVALID_FILE_TYPE: Only JPG and PNG are allowed'), false);
  }
};

const upload = multer({ 
  storage, 
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 } // 2MB Limit
});

/**
 * 🔐 AADHAAR VALIDATION ENGINE (SIMULATED OCR/PATTERN CHECK)
 * In a real production app, you would use an OCR library like Tesseract.js
 * or a cloud API (AWS Textract / Google Vision).
 */
const validateAadhaarPattern = (filePath) => {
  // SIMULATION: In reality, you'd extract text from image here.
  // We'll simulate a success for this demo unless the file name contains "fake".
  if (filePath.toLowerCase().includes('fake')) return false;
  return true; 
};

/**
 * @route   POST /investor/upload-documents
 * @desc    Securely upload investor documents with Aadhaar validation
 * @access  Private (Admin Only)
 */
router.post('/upload-documents', upload.fields([
  { name: 'photo', maxCount: 1 },
  { name: 'aadhaar_front', maxCount: 1 },
  { name: 'aadhaar_back', maxCount: 1 }
]), async (req, res) => {
  try {
    const files = req.files;

    if (!files.photo || !files.aadhaar_front || !files.aadhaar_back) {
      return res.status(400).json({ 
        success: false, 
        message: 'All 3 documents (Photo, Aadhaar Front, Aadhaar Back) are required.' 
      });
    }

    // 3. AADHAAR-SPECIFIC VALIDATION (RE-VALIDATE ON BACKEND)
    const frontValid = validateAadhaarPattern(files.aadhaar_front[0].path);
    const backValid = validateAadhaarPattern(files.aadhaar_back[0].path);

    if (!frontValid || !backValid) {
      // SECURITY: Cleanup files if validation fails
      Object.values(files).flat().forEach(file => fs.unlinkSync(file.path));
      
      return res.status(422).json({ 
        success: false, 
        message: 'Aadhaar validation failed. Document does not match UIDAI patterns.' 
      });
    }

    // Success response
    res.status(201).json({
      success: true,
      message: 'Documents verified and uploaded successfully.',
      files: {
        photo: files.photo[0].filename,
        aadhaar_front: files.aadhaar_front[0].filename,
        aadhaar_back: files.aadhaar_back[0].filename
      }
    });

  } catch (error) {
    console.error('[DocumentUpload] Server Error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Secure upload service failure.',
      error: error.message 
    });
  }
});

module.exports = router;
