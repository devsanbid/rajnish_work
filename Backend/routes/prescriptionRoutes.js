const express = require('express');
const router = express.Router();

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

const { protect } = require('../middleware/auth');

router.get('/', getAllPrescriptions);
router.get('/search', searchPrescriptions);
router.get('/patient/:patientId', getPrescriptionsByPatient);
router.get('/doctor/:doctorId', getPrescriptionsByDoctor);

router.get('/:id', getPrescription);
router.post('/', createPrescription);
router.post('/:id/purchase', purchasePrescription);
router.put('/:id', updatePrescription);
router.delete('/:id', deletePrescription);

module.exports = router;
