const {
  consultarResumenKpis,
  consultarSerieDiaria,
  consultarTopProductos,
} = require('../services/dashboard.service');

const obtenerResumen = async (req, res) => {
  try {
    const kpis = await consultarResumenKpis();
    res.json({ ok: true, kpis });
  } catch (error) {
    console.error('Error en obtenerResumen:', error);
    res.status(500).json({ ok: false, mensaje: 'Error al obtener KPIs del dashboard' });
  }
};

const obtenerVentasMensuales = async (req, res) => {
  try {
    const serie_diaria = await consultarSerieDiaria();
    res.json({ ok: true, serie_diaria });
  } catch (error) {
    console.error('Error en obtenerVentasMensuales:', error);
    res.status(500).json({ ok: false, mensaje: 'Error al obtener la serie diaria de ventas' });
  }
};

const obtenerTopProductos = async (req, res) => {
  try {
    const top_productos = await consultarTopProductos();
    res.json({ ok: true, top_productos });
  } catch (error) {
    console.error('Error en obtenerTopProductos:', error);
    res.status(500).json({ ok: false, mensaje: 'Error al obtener top de productos' });
  }
};

module.exports = {
  obtenerResumen,
  obtenerVentasMensuales,
  obtenerTopProductos,
};