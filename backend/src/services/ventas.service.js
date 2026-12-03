const pool = require('../config/db');

async function listarVentas(limite = 50) {
  const { rows } = await pool.query(
    `SELECT v.id,
            TO_CHAR(v.fecha, 'YYYY-MM-DD') AS fecha,
            v.total::float AS total,
            COALESCE(u.nombre, 'Administrador') AS usuario,
            COUNT(dv.id)::int AS cantidad_items,
            COALESCE(SUM(dv.cantidad), 0)::int AS total_unidades,
            COALESCE(
              json_agg(
                json_build_object(
                  'id', dv.id,
                  'producto_id', dv.producto_id,
                  'producto', p.nombre,
                  'cantidad', dv.cantidad,
                  'precio_unitario', dv.precio_unitario::float,
                  'subtotal', dv.subtotal::float
                )
                ORDER BY dv.id ASC
              ) FILTER (WHERE dv.id IS NOT NULL),
              '[]'::json
            ) AS detalles
     FROM ventas v
     LEFT JOIN usuarios u ON u.id = v.usuario_id
     LEFT JOIN detalle_ventas dv ON dv.venta_id = v.id
     LEFT JOIN productos p ON p.id = dv.producto_id
     GROUP BY v.id, u.nombre
     ORDER BY v.fecha DESC, v.id DESC
     LIMIT $1`,
    [limite]
  );
  return rows;
}

async function registrarVenta({ fecha, usuario_id, items }) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const ventaRes = await client.query(
      `INSERT INTO ventas (fecha, usuario_id, total)
       VALUES ($1, $2, 0)
       RETURNING id, TO_CHAR(fecha, 'YYYY-MM-DD') AS fecha`,
      [fecha, usuario_id]
    );
    const ventaId = ventaRes.rows[0].id;
    let total = 0;

    for (const item of items) {
      const prodRes = await client.query(
        'SELECT id, precio_venta::float AS precio_venta FROM productos WHERE id = $1',
        [item.producto_id]
      );
      if (prodRes.rows.length === 0) {
        throw new Error(`Producto con ID ${item.producto_id} no encontrado`);
      }

      const cantidad = Number(item.cantidad);
      const precioUnitario = item.precio_unitario !== undefined
        ? Number(item.precio_unitario)
        : Number(prodRes.rows[0].precio_venta);
      const subtotal = Number((cantidad * precioUnitario).toFixed(2));
      total += subtotal;

      await client.query(
        `INSERT INTO detalle_ventas (venta_id, producto_id, cantidad, precio_unitario, subtotal)
         VALUES ($1, $2, $3, $4, $5)`,
        [ventaId, item.producto_id, cantidad, precioUnitario, subtotal]
      );
    }

    total = Number(total.toFixed(2));
    await client.query('UPDATE ventas SET total = $1 WHERE id = $2', [total, ventaId]);
    await client.query('COMMIT');

    return { id: ventaId, fecha: ventaRes.rows[0].fecha, total };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function listarTemporadas() {
  const { rows } = await pool.query(`
    SELECT id,
           nombre,
           TO_CHAR(fecha_inicio, 'YYYY-MM-DD') AS fecha_inicio,
           TO_CHAR(fecha_fin, 'YYYY-MM-DD') AS fecha_fin
    FROM temporadas
    ORDER BY fecha_inicio ASC
  `);
  return rows;
}

async function crearTemporada({ nombre, fecha_inicio, fecha_fin }) {
  const { rows } = await pool.query(
    `INSERT INTO temporadas (nombre, fecha_inicio, fecha_fin)
     VALUES ($1, $2, $3)
     RETURNING id, nombre,
               TO_CHAR(fecha_inicio, 'YYYY-MM-DD') AS fecha_inicio,
               TO_CHAR(fecha_fin, 'YYYY-MM-DD') AS fecha_fin`,
    [nombre, fecha_inicio, fecha_fin]
  );
  return rows[0];
}

async function eliminarTemporada(id) {
  const { rowCount } = await pool.query('DELETE FROM temporadas WHERE id = $1', [id]);
  return rowCount > 0;
}

module.exports = {
  listarVentas,
  registrarVenta,
  listarTemporadas,
  crearTemporada,
  eliminarTemporada,
};