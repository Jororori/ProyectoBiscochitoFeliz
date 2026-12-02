const express = require('express');
const router = express.Router();
const verificarToken = require('../middlewares/auth.middleware');
const { reporteVentas, reportePredicciones, reporteProduccion } = require('../controllers/reportes.controller');

router.get('/ventas', verificarToken, reporteVentas);
router.get('/predicciones', verificarToken, reportePredicciones);
router.get('/produccion', verificarToken, reporteProduccion);

module.exports = router;