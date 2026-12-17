const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');
const { execFile } = require('node:child_process');
const config = require('./config');
const ventasController = require('./controllers/ventasController');

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
  if (url.pathname === '/styles.css') {
    const css = fs.readFileSync(path.join(__dirname, 'public', 'styles.css'));
    response.writeHead(200, { 'Content-Type': 'text/css; charset=utf-8' });
    response.end(css);
    return;
  }
  if (url.pathname === '/') {
    await ventasController.inicio(request, response, Object.fromEntries(url.searchParams));
    return;
  }
  response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  response.end('Página no encontrada');
});

server.listen(config.port, '127.0.0.1', () => {
  console.log(`App lista en http://127.0.0.1:${config.port}`);
  console.log(`SQL Server configurado como ${config.server}, base ${config.database}`);
  if (process.env.OPEN_BROWSER !== 'false') {
    execFile('cmd.exe', ['/c', 'start', '', `http://127.0.0.1:${config.port}`], { windowsHide: true });
  }
});
