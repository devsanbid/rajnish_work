const express = require('express');
const router = express.Router();

// Import controllers
const {
  getAllPrescriptions,
  getPrescription,
  createPrescription,
  updatePrescription,
  deletePrescription,
  getPrescriptionsByPatient,
  getPrescriptionsByDoctor,
  searchPrescriptions,
  purchasePrescription
} = require('../controllers/prescriptionController');

// Import middleware
const { protect } = require('../middlewares/authMiddleware');

// Prescription management routes
router.get('/', getAllPrescriptions);
router.get('/search', searchPrescriptions);
router.get('/patient/:patientId', getPrescriptionsByPatient);
router.get('/doctor/:doctorId', getPrescriptionsByDoctor);

// Individual prescription routes
router.get('/:id', getPrescription);
router.post('/', createPrescription);
router.post('/:id/purchase', purchasePrescription);
router.put('/:id', updatePrescription);
router.delete('/:id', deletePrescription);

module.exports = router;
