const express = require('express');
const router = express.Router();
const verificarToken = require('../middlewares/auth.middleware');
const {
  obtenerResumen,
  obtenerVentasMensuales,
  obtenerTopProductos,
} = require('../controllers/dashboard.controller');

router.get('/resumen', verificarToken, obtenerResumen);
router.get('/ventas-mensuales', verificarToken, obtenerVentasMensuales);
router.get('/top-productos', verificarToken, obtenerTopProductos);

module.exports = router;