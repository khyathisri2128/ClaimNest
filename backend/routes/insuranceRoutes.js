const express = require('express');
const { getInsurances, createInsurance, updateInsurance, deleteInsurance } = require('../controllers/insuranceController');

const router = express.Router();

router.route('/')
  .get(getInsurances)
  .post(createInsurance);

router.route('/:id')
  .put(updateInsurance)
  .delete(deleteInsurance);

module.exports = router;
