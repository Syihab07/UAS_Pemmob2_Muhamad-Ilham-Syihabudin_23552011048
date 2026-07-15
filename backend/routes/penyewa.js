const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/penyewaController');

router.get('/', ctrl.getAllPenyewa);
router.get('/:id', ctrl.getPenyewaById);
router.post('/', ctrl.createPenyewa);
router.put('/:id', ctrl.updatePenyewa);
router.delete('/:id', ctrl.deletePenyewa);

module.exports = router;
