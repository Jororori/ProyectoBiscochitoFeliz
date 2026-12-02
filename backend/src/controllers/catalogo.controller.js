const catalogoService = require('../services/catalogo.service');

const obtenerCategorias = async (req, res) => {
  try {
    const categorias = await catalogoService.listarCategorias();
    res.json({ ok: true, categorias });
  } catch (error) {
    console.error('Error en obtenerCategorias:', error);
    res.status(500).json({ ok: false, mensaje: 'Error al listar categorías' });
  }
};

const obtenerProductos = async (req, res) => {
  try {
    const productos = await catalogoService.listarProductos();
    res.json({ ok: true, productos });
  } catch (error) {
    console.error('Error en obtenerProductos:', error);
    res.status(500).json({ ok: false, mensaje: 'Error al listar productos' });
  }
};

const registrarProducto = async (req, res) => {
  try {
    const { nombre, categoria_id, precio_venta, costo_produccion } = req.body;
    if (!nombre || precio_venta === undefined || costo_produccion === undefined) {
      return res.status(400).json({ ok: false, mensaje: 'Nombre, precio de venta y costo son obligatorios' });
    }
    const producto = await catalogoService.crearProducto({
      nombre: nombre.trim(),
      categoria_id: categoria_id ? Number(categoria_id) : null,
      precio_venta: Number(precio_venta),
      costo_produccion: Number(costo_produccion),
    });
    res.status(201).json({ ok: true, producto });
  } catch (error) {
    console.error('Error en registrarProducto:', error);
    res.status(500).json({ ok: false, mensaje: 'Error al registrar producto' });
  }
};

const editarProducto = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, categoria_id, precio_venta, costo_produccion, activo } = req.body;
    const producto = await catalogoService.actualizarProducto(Number(id), {
      nombre: nombre !== undefined ? nombre.trim() : null,
      categoria_id: categoria_id !== undefined && categoria_id !== '' ? Number(categoria_id) : null,
      precio_venta: precio_venta !== undefined ? Number(precio_venta) : null,
      costo_produccion: costo_produccion !== undefined ? Number(costo_produccion) : null,
      activo: typeof activo === 'boolean' ? activo : null,
    });
    if (!producto) {
      return res.status(404).json({ ok: false, mensaje: 'Producto no encontrado' });
    }
    res.json({ ok: true, producto });
  } catch (error) {
    console.error('Error en editarProducto:', error);
    res.status(500).json({ ok: false, mensaje: 'Error al actualizar producto' });
  }
};

const obtenerInsumos = async (req, res) => {
  try {
    const insumos = await catalogoService.listarInsumos();
    res.json({ ok: true, insumos });
  } catch (error) {
    console.error('Error en obtenerInsumos:', error);
    res.status(500).json({ ok: false, mensaje: 'Error al listar insumos' });
  }
};

const registrarInsumo = async (req, res) => {
  try {
    const { nombre, unidad_medida, stock_actual, stock_minimo, costo_unitario } = req.body;
    if (!nombre || !unidad_medida) {
      return res.status(400).json({ ok: false, mensaje: 'Nombre y unidad de medida son obligatorios' });
    }
    const insumo = await catalogoService.crearInsumo({
      nombre: nombre.trim(),
      unidad_medida: unidad_medida.trim(),
      stock_actual: Number(stock_actual || 0),
      stock_minimo: Number(stock_minimo || 0),
      costo_unitario: Number(costo_unitario || 0),
    });
    res.status(201).json({ ok: true, insumo });
  } catch (error) {
    console.error('Error en registrarInsumo:', error);
    res.status(500).json({ ok: false, mensaje: 'Error al registrar insumo' });
  }
};

const modificarStockInsumo = async (req, res) => {
  try {
    const { id } = req.params;
    const { stock_actual } = req.body;
    if (stock_actual === undefined || Number(stock_actual) < 0) {
      return res.status(400).json({ ok: false, mensaje: 'Stock inválido' });
    }
    const insumo = await catalogoService.actualizarStockInsumo(Number(id), Number(stock_actual));
    if (!insumo) {
      return res.status(404).json({ ok: false, mensaje: 'Insumo no encontrado' });
    }
    res.json({ ok: true, insumo });
  } catch (error) {
    console.error('Error en modificarStockInsumo:', error);
    res.status(500).json({ ok: false, mensaje: 'Error al actualizar stock del insumo' });
  }
};

module.exports = {
  obtenerCategorias,
  obtenerProductos,
  registrarProducto,
  editarProducto,
  obtenerInsumos,
  registrarInsumo,
  modificarStockInsumo,
};