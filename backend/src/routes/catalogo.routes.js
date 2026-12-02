const express = require('express');
const router = express.Router();
const verificarToken = require('../middlewares/auth.middleware');
const {
  obtenerCategorias,
  obtenerProductos,
  registrarProducto,
  editarProducto,
  obtenerInsumos,
  registrarInsumo,
  modificarStockInsumo,
} = require('../controllers/catalogo.controller');

router.get('/categorias', verificarToken, obtenerCategorias);
router.get('/productos', verificarToken, obtenerProductos);
router.post('/productos', verificarToken, registrarProducto);
router.put('/productos/:id', verificarToken, editarProducto);
router.get('/insumos', verificarToken, obtenerInsumos);
router.post('/insumos', verificarToken, registrarInsumo);
router.patch('/insumos/:id/stock', verificarToken, modificarStockInsumo);

module.exports = router;