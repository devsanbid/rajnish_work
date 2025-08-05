const express = require('express');
const router = express.Router();

// Import controllers
const {
  getAllDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  getDepartmentDoctors,
  getDepartmentStats,
  searchDepartments
} = require('../controllers/departmentController');

// Import middleware
const { protect } = require('../middlewares/authMiddleware');

// Public routes (for department listing)
router.get('/', getAllDepartments);
router.get('/search', searchDepartments);
router.get('/:id', getDepartmentById);
router.get('/:id/doctors', getDepartmentDoctors);

// Department management routes
router.post('/', createDepartment);
router.put('/:id', updateDepartment);
router.delete('/:id', deleteDepartment);
router.get('/:id/stats', getDepartmentStats);

module.exports = router;
