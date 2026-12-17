const { obtenerComisiones } = require('../models/ventasModel');
const renderizar = require('../views/ventasView');

function fechaValida(fecha) {
  return /^\d{4}-\d{2}-\d{2}$/.test(fecha || '') && !Number.isNaN(Date.parse(`${fecha}T00:00:00`));
}

async function inicio(request, response, query) {
  const hoy = new Date().toISOString().slice(0, 10);
  const desde = query.desde || '2026-10-01';
  const hasta = query.hasta || '2026-10-31';
  let datos;
  let error = '';

  if (!fechaValida(desde) || !fechaValida(hasta) || desde > hasta) {
    datos = { ventas: [], resumen: [], modo: 'Sin consulta' };
    error = 'Revisa las fechas. Ingresa un rango válido con la fecha inicial antes de la fecha final.';
  } else {
    datos = await obtenerComisiones(desde, hasta);
  }

  response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  response.end(renderizar({ desde, hasta, datos, error, hoy }));
}

module.exports = { inicio };
