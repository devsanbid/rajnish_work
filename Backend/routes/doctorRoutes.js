const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Import controllers
const {
  getAllDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  getDoctorProfile,
  updateDoctorProfile,
  uploadDoctorImage,
  getDoctorAppointments,
  getDoctorSchedule,
  updateDoctorSchedule,
  getDoctorAvailability,
  updateDoctorAvailability,
  getDoctorReviews,
  searchDoctors,
  getDoctorStats,
  getDoctorsByDepartment
} = require('../controllers/doctorController');

// Import middleware
const { protect } = require('../middlewares/authMiddleware');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = path.join(__dirname, '../uploads/doctors');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'doctor-' + uniqueSuffix + path.extname(file.originalname));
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

// Public routes (for doctor search and profiles)
router.get('/search', searchDoctors);
router.get('/department/:departmentId', getDoctorsByDepartment);

// Doctor management routes
router.get('/', getAllDoctors);
router.get('/stats', getDoctorStats);
router.post('/', createDoctor);
router.put('/:id', updateDoctor);
router.delete('/:id', deleteDoctor);

// Doctor profile routes
router.get('/:id', getDoctorById);
router.get('/profile/:id', getDoctorProfile);
router.put('/profile/:id', updateDoctorProfile);
router.post('/profile/:id/image', upload.single('profileImage'), uploadDoctorImage);

// Doctor schedule and availability routes
router.get('/:id/schedule', getDoctorSchedule);
router.put('/:id/schedule', updateDoctorSchedule);
router.get('/:id/availability', getDoctorAvailability);
router.put('/:id/availability', updateDoctorAvailability);

// Doctor appointments and reviews
router.get('/:id/appointments', getDoctorAppointments);
router.get('/:id/reviews', getDoctorReviews);

module.exports = router;
