const express = require('express');
const router = express.Router();
const verificarToken = require('../middlewares/auth.middleware');
const { obtenerModeloActivo, entrenar, predecir, historialPredicciones } = require('../controllers/prediccion.controller');

router.get('/modelo-activo', verificarToken, obtenerModeloActivo);
router.post('/entrenar', verificarToken, entrenar);
router.post('/predecir', verificarToken, predecir);
router.get('/historial', verificarToken, historialPredicciones);

module.exports = router;