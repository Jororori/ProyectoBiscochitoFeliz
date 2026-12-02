const codificarTemporada = (nombre = 'Normal') => {
  const clave = String(nombre).toLowerCase();
  if (clave.includes('pre-campaña') || clave.includes('pre-campana')) return 1;
  if (clave.includes('navid')) return 2;
  if (clave.includes('año nuevo') || clave.includes('ano nuevo')) return 3;
  if (clave.includes('patrias')) return 4;
  if (clave.includes('escolar')) return 5;
  return 0;
};

const construirFeatures = (fila) => [
  Number(fila.producto_id),
  Number(fila.dia_semana),
  Number(fila.mes),
  codificarTemporada(fila.temporada || 'Normal'),
  Number(fila.precio_venta),
];

const calcularMetricas = (reales, predichos) => {
  const n = reales.length;
  if (n === 0) return { mae: 0, rmse: 0, r2: 0 };

  let sumaAbs = 0;
  let sumaCuad = 0;
  const media = reales.reduce((acc, v) => acc + v, 0) / n;
  let ssTot = 0;

  for (let i = 0; i < n; i++) {
    const err = reales[i] - predichos[i];
    sumaAbs += Math.abs(err);
    sumaCuad += err * err;
    ssTot += Math.pow(reales[i] - media, 2);
  }

  const mae = Number((sumaAbs / n).toFixed(4));
  const rmse = Number(Math.sqrt(sumaCuad / n).toFixed(4));
  const r2 = ssTot === 0 ? 1 : Number(Math.max(0, 1 - sumaCuad / ssTot).toFixed(4));
  return { mae, rmse, r2 };
};

module.exports = { codificarTemporada, construirFeatures, calcularMetricas };