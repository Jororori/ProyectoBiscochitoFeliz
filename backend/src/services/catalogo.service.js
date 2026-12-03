const pool = require('../config/db');

async function listarCategorias() {
  const { rows } = await pool.query(`
    SELECT id, nombre, descripcion
    FROM categorias
    ORDER BY nombre ASC
  `);
  return rows;
}

async function listarProductos() {
  const { rows } = await pool.query(`
    SELECT p.id,
           p.nombre,
           p.categoria_id,
           COALESCE(c.nombre, 'Sin categoría') AS categoria,
           p.precio_venta::float AS precio_venta,
           p.costo_produccion::float AS costo_produccion,
           p.activo,
           p.created_at
    FROM productos p
    LEFT JOIN categorias c ON c.id = p.categoria_id
    ORDER BY p.id ASC
  `);
  return rows;
}

async function crearProducto({ nombre, categoria_id, precio_venta, costo_produccion }) {
  const { rows } = await pool.query(
    `INSERT INTO productos (nombre, categoria_id, precio_venta, costo_produccion, activo)
     VALUES ($1, $2, $3, $4, true)
     RETURNING id, nombre, categoria_id, precio_venta::float, costo_produccion::float, activo`,
    [nombre, categoria_id || null, precio_venta, costo_produccion]
  );
  return rows[0];
}

async function actualizarProducto(id, { nombre, categoria_id, precio_venta, costo_produccion, activo }) {
  const { rows } = await pool.query(
    `UPDATE productos
     SET nombre = COALESCE($1, nombre),
         categoria_id = COALESCE($2, categoria_id),
         precio_venta = COALESCE($3, precio_venta),
         costo_produccion = COALESCE($4, costo_produccion),
         activo = COALESCE($5, activo)
     WHERE id = $6
     RETURNING id, nombre, categoria_id, precio_venta::float, costo_produccion::float, activo`,
    [nombre, categoria_id, precio_venta, costo_produccion, activo, id]
  );
  return rows[0] || null;
}

async function listarInsumos() {
  const { rows } = await pool.query(`
    SELECT id,
           nombre,
           unidad_medida,
           stock_actual::float AS stock_actual,
           stock_minimo::float AS stock_minimo,
           costo_unitario::float AS costo_unitario
    FROM insumos
    ORDER BY id ASC
  `);
  return rows;
}

async function crearInsumo({ nombre, unidad_medida, stock_actual, stock_minimo, costo_unitario }) {
  const { rows } = await pool.query(
    `INSERT INTO insumos (nombre, unidad_medida, stock_actual, stock_minimo, costo_unitario)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, nombre, unidad_medida, stock_actual::float, stock_minimo::float, costo_unitario::float`,
    [nombre, unidad_medida, stock_actual, stock_minimo, costo_unitario]
  );
  return rows[0];
}

async function actualizarStockInsumo(id, stock_actual) {
  const { rows } = await pool.query(
    `UPDATE insumos
     SET stock_actual = $1
     WHERE id = $2
     RETURNING id, nombre, unidad_medida, stock_actual::float, stock_minimo::float, costo_unitario::float`,
    [stock_actual, id]
  );
  return rows[0] || null;
}

module.exports = {
  listarCategorias,
  listarProductos,
  crearProducto,
  actualizarProducto,
  listarInsumos,
  crearInsumo,
  actualizarStockInsumo,
};