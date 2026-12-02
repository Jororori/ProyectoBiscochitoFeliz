const pool = require('../config/db');
const { entrenarYGuardarModelo, predecirParaFecha } = require('../services/prediccion.service');

const obtenerModeloActivo = async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT id, algoritmo, fecha_entrenamiento,
             metrica_mae::float, metrica_rmse::float, metrica_r2::float, activo
      FROM modelos_ml
      WHERE activo = TRUE
      ORDER BY fecha_entrenamiento DESC
      LIMIT 1
    `);
    res.json({ ok: true, modelo: rows[0] || null });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: error.message });
  }
};

const entrenar = async (req, res) => {
  try {
    const { algoritmo } = req.body || {};
    const resultado = await entrenarYGuardarModelo(algoritmo);
    res.json({ ok: true, mensaje: 'Modelo entrenado exitosamente.', ...resultado });
  } catch (error) {
    res.status(400).json({ ok: false, mensaje: error.message });
  }
};

const predecir = async (req, res) => {
  try {
    const { fecha } = req.body;
    if (!fecha) return res.status(400).json({ ok: false, mensaje: 'Debes indicar la fecha objetivo.' });
    const resultado = await predecirParaFecha(fecha, req.usuario.id);
    res.json({ ok: true, ...resultado });
  } catch (error) {
    res.status(400).json({ ok: false, mensaje: error.message });
  }
};

const historialPredicciones = async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT pr.id, TO_CHAR(pr.fecha_prediccion, 'YYYY-MM-DD') AS fecha_prediccion,
             p.nombre AS producto, COALESCE(c.nombre, 'General') AS categoria,
             pr.cantidad_estimada, m.algoritmo, u.nombre AS usuario, pr.created_at
      FROM predicciones pr
      JOIN productos p ON p.id = pr.producto_id
      LEFT JOIN categorias c ON c.id = p.categoria_id
      JOIN modelos_ml m ON m.id = pr.modelo_id
      JOIN usuarios u ON u.id = pr.usuario_id
      ORDER BY pr.created_at DESC, pr.id DESC
      LIMIT 100
    `);
    res.json({ ok: true, historial: rows });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: error.message });
  }
};

module.exports = { obtenerModeloActivo, entrenar, predecir, historialPredicciones };