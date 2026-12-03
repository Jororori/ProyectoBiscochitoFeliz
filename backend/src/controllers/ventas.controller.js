const ventasService = require('../services/ventas.service');

const obtenerVentas = async (req, res) => {
  try {
    const limite = Math.min(Number(req.query.limite) || 60, 200);
    const ventas = await ventasService.listarVentas(limite);
    res.json({ ok: true, ventas });
  } catch (error) {
    console.error('Error en obtenerVentas:', error);
    res.status(500).json({ ok: false, mensaje: 'Error al listar ventas' });
  }
};

const crearVenta = async (req, res) => {
  try {
    const { fecha, items } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ ok: false, mensaje: 'Debes agregar al menos un producto a la venta' });
    }

    for (const item of items) {
      if (!item.producto_id || Number(item.cantidad) <= 0) {
        return res.status(400).json({ ok: false, mensaje: 'Cada producto debe tener una cantidad mayor a 0' });
      }
    }

    const fechaVenta = fecha || new Date().toISOString().slice(0, 10);
    const usuarioId = req.usuario?.id || req.user?.id || 1;

    const venta = await ventasService.registrarVenta({
      fecha: fechaVenta,
      usuario_id: usuarioId,
      items,
    });
    res.status(201).json({ ok: true, venta });
  } catch (error) {
    console.error('Error en crearVenta:', error);
    res.status(500).json({ ok: false, mensaje: error.message || 'Error al registrar venta' });
  }
};

const obtenerTemporadas = async (req, res) => {
  try {
    const temporadas = await ventasService.listarTemporadas();
    res.json({ ok: true, temporadas });
  } catch (error) {
    console.error('Error en obtenerTemporadas:', error);
    res.status(500).json({ ok: false, mensaje: 'Error al listar temporadas' });
  }
};

const registrarTemporada = async (req, res) => {
  try {
    const { nombre, fecha_inicio, fecha_fin } = req.body;
    if (!nombre || !fecha_inicio || !fecha_fin) {
      return res.status(400).json({ ok: false, mensaje: 'Nombre, fecha de inicio y fecha de fin son obligatorios' });
    }
    if (fecha_fin < fecha_inicio) {
      return res.status(400).json({ ok: false, mensaje: 'La fecha de fin no puede ser menor a la fecha de inicio' });
    }
    const temporada = await ventasService.crearTemporada({
      nombre: nombre.trim(),
      fecha_inicio,
      fecha_fin,
    });
    res.status(201).json({ ok: true, temporada });
  } catch (error) {
    console.error('Error en registrarTemporada:', error);
    res.status(500).json({ ok: false, mensaje: 'Error al registrar temporada' });
  }
};

const borrarTemporada = async (req, res) => {
  try {
    const eliminada = await ventasService.eliminarTemporada(Number(req.params.id));
    if (!eliminada) {
      return res.status(404).json({ ok: false, mensaje: 'Temporada no encontrada' });
    }
    res.json({ ok: true, mensaje: 'Temporada eliminada' });
  } catch (error) {
    console.error('Error en borrarTemporada:', error);
    res.status(500).json({ ok: false, mensaje: 'Error al eliminar temporada' });
  }
};

module.exports = {
  obtenerVentas,
  crearVenta,
  obtenerTemporadas,
  registrarTemporada,
  borrarTemporada,
};