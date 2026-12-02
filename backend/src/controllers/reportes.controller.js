const pool = require('../config/db');

const reporteVentas = async (req, res) => {
  try {
    const { desde, hasta } = req.query;
    const { rows } = await pool.query(
      `SELECT v.id AS venta_id,
              TO_CHAR(v.fecha, 'YYYY-MM-DD') AS fecha,
              u.nombre AS vendedor,
              p.nombre AS producto,
              COALESCE(c.nombre, 'General') AS categoria,
              dv.cantidad,
              dv.precio_unitario::float AS precio_unitario,
              dv.subtotal::float AS subtotal
       FROM ventas v
       JOIN usuarios u ON u.id = v.usuario_id
       JOIN detalle_ventas dv ON dv.venta_id = v.id
       JOIN productos p ON p.id = dv.producto_id
       LEFT JOIN categorias c ON c.id = p.categoria_id
       WHERE ($1::DATE IS NULL OR v.fecha >= $1::DATE)
         AND ($2::DATE IS NULL OR v.fecha <= $2::DATE)
       ORDER BY v.fecha DESC, v.id DESC
       LIMIT 1000`,
      [desde || null, hasta || null]
    );
    res.json({ ok: true, datos: rows });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: error.message });
  }
};

const reportePredicciones = async (req, res) => {
  try {
    const { desde, hasta } = req.query;
    const { rows } = await pool.query(
      `SELECT pr.id,
              TO_CHAR(pr.fecha_prediccion, 'YYYY-MM-DD') AS fecha_prediccion,
              p.nombre AS producto,
              COALESCE(c.nombre, 'General') AS categoria,
              pr.cantidad_estimada,
              m.algoritmo,
              m.metrica_r2::float AS metrica_r2
       FROM predicciones pr
       JOIN productos p ON p.id = pr.producto_id
       LEFT JOIN categorias c ON c.id = p.categoria_id
       JOIN modelos_ml m ON m.id = pr.modelo_id
       WHERE ($1::DATE IS NULL OR pr.fecha_prediccion >= $1::DATE)
         AND ($2::DATE IS NULL OR pr.fecha_prediccion <= $2::DATE)
       ORDER BY pr.fecha_prediccion DESC, pr.id DESC
       LIMIT 1000`,
      [desde || null, hasta || null]
    );
    res.json({ ok: true, datos: rows });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: error.message });
  }
};

const reporteProduccion = async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT pr.id,
             TO_CHAR(pr.fecha, 'YYYY-MM-DD') AS fecha,
             p.nombre AS producto,
             pr.cantidad_recomendada,
             pr.cantidad_producida,
             pr.cantidad_sobrante
      FROM produccion pr
      JOIN productos p ON p.id = pr.producto_id
      ORDER BY pr.fecha DESC, pr.id DESC
      LIMIT 1000
    `);
    res.json({ ok: true, datos: rows });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: error.message });
  }
};

module.exports = { reporteVentas, reportePredicciones, reporteProduccion };