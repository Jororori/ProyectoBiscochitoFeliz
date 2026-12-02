const pool = require('../config/db');

const obtenerRecomendacion = async (req, res) => {
  try {
    const { fecha } = req.query;
    if (!fecha) return res.status(400).json({ ok: false, mensaje: 'Debes indicar la fecha (?fecha=YYYY-MM-DD).' });

    const cfgRes = await pool.query("SELECT valor FROM configuracion WHERE clave = 'margen_seguridad_porcentaje'");
    const margen = Number(cfgRes.rows[0]?.valor || 5) / 100;

    const { rows: recomendaciones } = await pool.query(
      `SELECT DISTINCT ON (pr.producto_id)
         pr.id AS prediccion_id,
         TO_CHAR(pr.fecha_prediccion, 'YYYY-MM-DD') AS fecha_prediccion,
         pr.producto_id,
         p.nombre AS producto,
         COALESCE(c.nombre, 'General') AS categoria,
         pr.cantidad_estimada,
         CEIL(pr.cantidad_estimada * (1 + $2::NUMERIC))::INTEGER AS cantidad_recomendada
       FROM predicciones pr
       JOIN productos p ON p.id = pr.producto_id
       LEFT JOIN categorias c ON c.id = p.categoria_id
       WHERE pr.fecha_prediccion = $1::DATE
       ORDER BY pr.producto_id, pr.created_at DESC`,
      [fecha, margen]
    );

    const { rows: insumosRequeridos } = await pool.query(
      `WITH plan AS (
         SELECT DISTINCT ON (pr.producto_id)
           pr.producto_id,
           CEIL(pr.cantidad_estimada * (1 + $2::NUMERIC))::NUMERIC AS cantidad_recomendada
         FROM predicciones pr
         WHERE pr.fecha_prediccion = $1::DATE
         ORDER BY pr.producto_id, pr.created_at DESC
       )
       SELECT i.id, i.nombre, i.unidad_medida,
              i.stock_actual::float AS stock_actual,
              ROUND(SUM(plan.cantidad_recomendada * rp.cantidad_requerida), 2)::float AS cantidad_requerida,
              ROUND(GREATEST(SUM(plan.cantidad_recomendada * rp.cantidad_requerida) - i.stock_actual, 0), 2)::float AS faltante
       FROM plan
       JOIN recetas_producto rp ON rp.producto_id = plan.producto_id
       JOIN insumos i ON i.id = rp.insumo_id
       GROUP BY i.id, i.nombre, i.unidad_medida, i.stock_actual
       ORDER BY faltante DESC, i.nombre ASC`,
      [fecha, margen]
    );

    res.json({
      ok: true,
      fecha,
      margen_seguridad_aplicado: `${Math.round(margen * 100)}%`,
      recomendaciones,
      insumos_requeridos: insumosRequeridos,
    });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: error.message });
  }
};

const registrarProduccion = async (req, res) => {
  try {
    const { fecha, producto_id, cantidad_recomendada, cantidad_producida, prediccion_id } = req.body;
    if (!fecha || !producto_id || cantidad_producida == null) {
      return res.status(400).json({ ok: false, mensaje: 'Fecha, producto y cantidad producida son obligatorios.' });
    }

    const ventasRes = await pool.query(
      `SELECT COALESCE(SUM(dv.cantidad), 0)::INTEGER AS vendido
       FROM detalle_ventas dv
       JOIN ventas v ON v.id = dv.venta_id
       WHERE v.fecha = $1::DATE AND dv.producto_id = $2`,
      [fecha, producto_id]
    );

    const vendido = ventasRes.rows[0].vendido;
    const sobrante = Math.max(0, Number(cantidad_producida) - vendido);

    const { rows } = await pool.query(
      `INSERT INTO produccion (fecha, producto_id, cantidad_recomendada, cantidad_producida, cantidad_sobrante, prediccion_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [fecha, producto_id, cantidad_recomendada || cantidad_producida, cantidad_producida, sobrante, prediccion_id || null]
    );

    res.status(201).json({ ok: true, produccion: rows[0] });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: error.message });
  }
};

const listarProduccion = async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT pr.id, TO_CHAR(pr.fecha, 'YYYY-MM-DD') AS fecha,
             p.nombre AS producto, pr.cantidad_recomendada,
             pr.cantidad_producida, pr.cantidad_sobrante
      FROM produccion pr
      JOIN productos p ON p.id = pr.producto_id
      ORDER BY pr.fecha DESC, pr.id DESC
      LIMIT 100
    `);
    res.json({ ok: true, registros: rows });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: error.message });
  }
};

module.exports = { obtenerRecomendacion, registrarProduccion, listarProduccion };