const pool = require('../config/db');

async function consultarResumenKpis() {
  const [ventasRes, productosRes, insumosRes, modeloRes] = await Promise.all([
    pool.query(`
      SELECT COALESCE(SUM(total), 0)::float AS ingresos_totales,
             COUNT(*)::int AS total_ventas
      FROM ventas
    `),
    pool.query(`
      SELECT COUNT(*)::int AS productos_activos
      FROM productos
      WHERE activo = true
    `),
    pool.query(`
      SELECT COUNT(*)::int AS insumos_criticos
      FROM insumos
      WHERE stock_actual <= stock_minimo
    `),
    pool.query(`
      SELECT id, algoritmo, fecha_entrenamiento,
             metrica_mae::float AS metrica_mae,
             metrica_rmse::float AS metrica_rmse,
             metrica_r2::float AS metrica_r2
      FROM modelos_ml
      WHERE activo = true
      ORDER BY fecha_entrenamiento DESC
      LIMIT 1
    `),
  ]);

  return {
    ingresos_totales: Number(ventasRes.rows[0]?.ingresos_totales || 0),
    total_ventas: Number(ventasRes.rows[0]?.total_ventas || 0),
    productos_activos: Number(productosRes.rows[0]?.productos_activos || 0),
    insumos_criticos: Number(insumosRes.rows[0]?.insumos_criticos || 0),
    modelo_activo: modeloRes.rows[0] || null,
  };
}

async function consultarSerieDiaria() {
  const { rows } = await pool.query(`
    SELECT TO_CHAR(v.fecha, 'YYYY-MM-DD') AS fecha,
           COALESCE(SUM(dv.cantidad), 0)::int AS total_unidades,
           COALESCE(SUM(dv.subtotal), 0)::float AS total_ingresos
    FROM ventas v
    INNER JOIN detalle_ventas dv ON dv.venta_id = v.id
    GROUP BY v.fecha
    ORDER BY v.fecha ASC
    LIMIT 60
  `);
  return rows;
}

async function consultarTopProductos() {
  const { rows } = await pool.query(`
    SELECT p.id,
           p.nombre AS producto,
           COALESCE(SUM(dv.cantidad), 0)::int AS unidades_vendidas,
           COALESCE(SUM(dv.subtotal), 0)::float AS ingresos
    FROM detalle_ventas dv
    INNER JOIN productos p ON p.id = dv.producto_id
    GROUP BY p.id, p.nombre
    ORDER BY unidades_vendidas DESC
    LIMIT 7
  `);
  return rows;
}

module.exports = {
  consultarResumenKpis,
  consultarSerieDiaria,
  consultarTopProductos,
};