const express = require('express');
const router = express.Router();
const verificarToken = require('../middlewares/auth.middleware');
const {
  obtenerVentas,
  crearVenta,
  obtenerTemporadas,
  registrarTemporada,
  borrarTemporada,
} = require('../controllers/ventas.controller');

router.get('/', verificarToken, obtenerVentas);
router.post('/', verificarToken, crearVenta);
router.get('/temporadas', verificarToken, obtenerTemporadas);
router.post('/temporadas', verificarToken, registrarTemporada);
router.delete('/temporadas/:id', verificarToken, borrarTemporada);

module.exports = router;