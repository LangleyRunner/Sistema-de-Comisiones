module.exports = {
  port: Number(process.env.PORT || 3001),
  server: process.env.SQL_SERVER || 'lpc:FERDINAND\\SQLEXPRESS',
  database: process.env.SQL_DATABASE || 'ComisionesVentas',
  sqlUser: process.env.SQL_USER || '',
  sqlPassword: process.env.SQL_PASSWORD || '',
  sqlcmd: process.env.SQLCMD_PATH || 'C:\\Program Files\\Microsoft SQL Server\\Client SDK\\ODBC\\180\\Tools\\Binn\\SQLCMD.EXE'
};
