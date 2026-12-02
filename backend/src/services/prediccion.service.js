const pool = require('../config/db');
const { entrenarModelo } = require('../ml/entrenar');
const { ejecutarPrediccion } = require('../ml/predecir');

const entrenarYGuardarModelo = async (algoritmoSolicitado) => {
  await pool.query('ALTER TABLE modelos_ml ADD COLUMN IF NOT EXISTS ruta_archivo VARCHAR(255)');

  let algoritmo = algoritmoSolicitado;
  if (!algoritmo) {
    const cfgRes = await pool.query("SELECT valor FROM configuracion WHERE clave = 'algoritmo_activo'");
    algoritmo = cfgRes.rows[0]?.valor || 'random_forest';
  }

  const histRes = await pool.query(`
    SELECT
      v.fecha,
      EXTRACT(DOW FROM v.fecha)::INTEGER AS dia_semana,
      EXTRACT(MONTH FROM v.fecha)::INTEGER AS mes,
      COALESCE(MAX(t.nombre), 'Normal') AS temporada,
      dv.producto_id,
      p.nombre AS producto,
      COALESCE(c.nombre, 'General') AS categoria,
      p.precio_venta::FLOAT AS precio_venta,
      SUM(dv.cantidad)::INTEGER AS cantidad_vendida
    FROM ventas v
    JOIN detalle_ventas dv ON dv.venta_id = v.id
    JOIN productos p ON p.id = dv.producto_id
    LEFT JOIN categorias c ON c.id = p.categoria_id
    LEFT JOIN temporadas t ON v.fecha BETWEEN t.fecha_inicio AND t.fecha_fin
    GROUP BY v.fecha, dv.producto_id, p.nombre, c.nombre, p.precio_venta
    ORDER BY v.fecha ASC
  `);

  const resultado = entrenarModelo(histRes.rows, algoritmo);

  await pool.query('UPDATE modelos_ml SET activo = FALSE');
  const insertRes = await pool.query(
    `INSERT INTO modelos_ml (algoritmo, metrica_mae, metrica_rmse, metrica_r2, activo, ruta_archivo)
     VALUES ($1, $2, $3, $4, TRUE, $5)
     RETURNING id, algoritmo, fecha_entrenamiento, metrica_mae::float, metrica_rmse::float, metrica_r2::float, activo`,
    [algoritmo, resultado.metricas.mae, resultado.metricas.rmse, resultado.metricas.r2, resultado.rutaArchivo]
  );

  return {
    modelo: insertRes.rows[0],
    filas_entrenamiento: resultado.totalFilas,
  };
};

const predecirParaFecha = async (fechaPrediccion, usuarioId) => {
  await pool.query('ALTER TABLE modelos_ml ADD COLUMN IF NOT EXISTS ruta_archivo VARCHAR(255)');

  const modeloRes = await pool.query(
    'SELECT * FROM modelos_ml WHERE activo = TRUE ORDER BY fecha_entrenamiento DESC LIMIT 1'
  );
  if (modeloRes.rows.length === 0 || !modeloRes.rows[0].ruta_archivo) {
    throw new Error('No hay un modelo entrenado activo. Primero entrena el modelo desde esta pantalla.');
  }
  const modeloActivo = modeloRes.rows[0];

  const tempRes = await pool.query(
    'SELECT nombre FROM temporadas WHERE $1::DATE BETWEEN fecha_inicio AND fecha_fin LIMIT 1',
    [fechaPrediccion]
  );
  const temporada = tempRes.rows[0]?.nombre || 'Normal';

  const fechaObj = new Date(`${fechaPrediccion}T00:00:00`);
  const diaSemana = fechaObj.getDay();
  const mes = fechaObj.getMonth() + 1;

  const prodRes = await pool.query(`
    SELECT p.id AS producto_id, p.nombre AS producto,
           COALESCE(c.nombre, 'General') AS categoria,
           p.precio_venta::FLOAT AS precio_venta
    FROM productos p
    LEFT JOIN categorias c ON c.id = p.categoria_id
    WHERE p.activo = TRUE
    ORDER BY p.id ASC
  `);

  const entradas = prodRes.rows.map((p) => ({
    producto_id: p.producto_id,
    dia_semana: diaSemana,
    mes,
    temporada,
    precio_venta: p.precio_venta,
  }));

  const cantidades = ejecutarPrediccion(modeloActivo.ruta_archivo, entradas);
  const resultados = [];

  for (let i = 0; i < prodRes.rows.length; i++) {
    const prod = prodRes.rows[i];
    const estimada = cantidades[i];
    const ins = await pool.query(
      `INSERT INTO predicciones (fecha_prediccion, producto_id, cantidad_estimada, modelo_id, usuario_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [fechaPrediccion, prod.producto_id, estimada, modeloActivo.id, usuarioId]
    );
    resultados.push({
      prediccion_id: ins.rows[0].id,
      fecha_prediccion: fechaPrediccion,
      temporada,
      producto_id: prod.producto_id,
      producto: prod.producto,
      categoria: prod.categoria,
      cantidad_estimada: estimada,
    });
  }

  return {
    modelo_usado: modeloActivo.algoritmo,
    metrica_r2: Number(modeloActivo.metrica_r2),
    temporada_detectada: temporada,
    predicciones: resultados,
  };
};

module.exports = { entrenarYGuardarModelo, predecirParaFecha };