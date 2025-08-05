const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Import controllers
const {
  getAllPatients,
  getPatientById,
  createPatient,
  updatePatient,
  deletePatient,
  getPatientProfile,
  updatePatientProfile,
  uploadPatientImage,
  getPatientAppointments,
  getPatientPrescriptions,
  getPatientInvoices,
  searchPatients,
  getPatientStats
} = require('../controllers/patientController');

// Import middleware
const { protect } = require('../middlewares/authMiddleware');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = path.join(__dirname, '../uploads/patients');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'patient-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: function (req, file, cb) {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

// Public routes (for patient registration)
router.post('/register', createPatient);

// Patient management routes
router.get('/', getAllPatients);
router.get('/search', searchPatients);
router.get('/stats', getPatientStats);
router.get('/:id', getPatientById);
router.put('/:id', updatePatient);
router.delete('/:id', deletePatient);

// Patient profile routes
router.get('/profile/:id', getPatientProfile);
router.put('/profile/:id', updatePatientProfile);
router.post('/profile/:id/image', upload.single('profileImage'), uploadPatientImage);

// Patient related data routes
router.get('/:id/appointments', getPatientAppointments);
router.get('/:id/prescriptions', getPatientPrescriptions);
router.get('/:id/invoices', getPatientInvoices);

module.exports = router;
