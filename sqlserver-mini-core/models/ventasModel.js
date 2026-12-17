const { execFile } = require('node:child_process');
const config = require('../config');

const ventasDeEjemplo = [
  { VentaId: 1, Vendedor: 'Ana Pérez', FechaVenta: '2026-10-03', Descripcion: 'Venta de teclado', Monto: 100, ReglaAplicada: 'Comisión general', PorcentajeComision: 5, Comision: 5 },
  { VentaId: 2, Vendedor: 'Ana Pérez', FechaVenta: '2026-10-15', Descripcion: 'Venta de monitor', Monto: 250, ReglaAplicada: 'Comisión especial', PorcentajeComision: 8, Comision: 20 },
  { VentaId: 3, Vendedor: 'Luis Mora', FechaVenta: '2026-10-15', Descripcion: 'Venta de mouse', Monto: 50, ReglaAplicada: 'Comisión general', PorcentajeComision: 5, Comision: 2.5 },
  { VentaId: 4, Vendedor: 'Luis Mora', FechaVenta: '2026-11-02', Descripcion: 'Venta de impresora', Monto: 300, ReglaAplicada: 'Comisión general', PorcentajeComision: 5, Comision: 15 }
];

function consultarSql(desde, hasta) {
  const query = `SET NOCOUNT ON;
DECLARE @Desde date = CONVERT(date, '${desde}', 23);
DECLARE @Hasta date = CONVERT(date, '${hasta}', 23);
SELECT JSON_QUERY((SELECT v.VentaId, CONCAT(d.Nombre, ' ', d.Apellido) AS Vendedor,
 CONVERT(varchar(10), v.FechaVenta, 23) AS FechaVenta, v.Descripcion, v.Monto,
 r.Nombre AS ReglaAplicada, r.PorcentajeComision,
 CAST(v.Monto * r.PorcentajeComision / 100.0 AS decimal(10,2)) AS Comision
 FROM dbo.Ventas v INNER JOIN dbo.Vendedor d ON d.VendedorId = v.VendedorId
 INNER JOIN dbo.Reglas r ON r.ReglaId = v.ReglaId
 WHERE v.FechaVenta >= @Desde AND v.FechaVenta <= @Hasta
 ORDER BY v.FechaVenta, d.Apellido, d.Nombre FOR JSON PATH)) AS ventas,
 JSON_QUERY((SELECT CONCAT(d.Nombre, ' ', d.Apellido) AS Vendedor, COUNT(*) AS CantidadVentas,
 SUM(v.Monto) AS TotalVendido,
 CAST(SUM(v.Monto * r.PorcentajeComision / 100.0) AS decimal(10,2)) AS TotalComision
 FROM dbo.Ventas v INNER JOIN dbo.Vendedor d ON d.VendedorId = v.VendedorId
 INNER JOIN dbo.Reglas r ON r.ReglaId = v.ReglaId
 WHERE v.FechaVenta >= @Desde AND v.FechaVenta <= @Hasta
 GROUP BY d.Nombre, d.Apellido ORDER BY d.Apellido, d.Nombre FOR JSON PATH)) AS resumen
FOR JSON PATH, WITHOUT_ARRAY_WRAPPER;`;

  return new Promise((resolve, reject) => {
    if (Boolean(config.sqlUser) !== Boolean(config.sqlPassword)) return reject(new Error('Configura SQL_USER y SQL_PASSWORD al mismo tiempo.'));
    const authArgs = config.sqlUser ? ['-U', config.sqlUser] : ['-E'];
    const env = { ...process.env };
    if (config.sqlPassword) env.SQLCMDPASSWORD = config.sqlPassword;
    execFile(config.sqlcmd, ['-S', config.server, ...authArgs, '-C', '-l', '2', '-d', config.database, '-b', '-w', '65535', '-y', '0', '-Q', query], { windowsHide: true, timeout: 6000, maxBuffer: 1024 * 1024, env }, (error, stdout, stderr) => {
      if (error) return reject(new Error((stderr || stdout || error.message).trim()));
      try {
        const json = stdout.trim().split(/\r?\n/).map(line => line.trim()).find(line => line.startsWith('{')) || '';
        const result = JSON.parse(json || '{}');
        resolve({ ventas: result.ventas || [], resumen: result.resumen || [], modo: 'SQL Server' });
      } catch (parseError) {
        reject(new Error(`No se pudo leer la respuesta de SQL Server. ${parseError.message}`));
      }
    });
  });
}

async function obtenerComisiones(desde, hasta) {
  try {
    return await consultarSql(desde, hasta);
  } catch (error) {
    const ventas = ventasDeEjemplo.filter(v => v.FechaVenta >= desde && v.FechaVenta <= hasta);
    const resumenMap = new Map();
    for (const venta of ventas) {
      const item = resumenMap.get(venta.Vendedor) || { Vendedor: venta.Vendedor, CantidadVentas: 0, TotalVendido: 0, TotalComision: 0 };
      item.CantidadVentas += 1;
      item.TotalVendido += venta.Monto;
      item.TotalComision += venta.Comision;
      resumenMap.set(venta.Vendedor, item);
    }
    return { ventas, resumen: [...resumenMap.values()], modo: 'Datos de prueba', aviso: error.message };
  }
}

module.exports = { obtenerComisiones };

