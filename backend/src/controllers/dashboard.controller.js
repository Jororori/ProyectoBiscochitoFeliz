const {
  consultarResumenKpis,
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

module.exports = {
  obtenerResumen,
};