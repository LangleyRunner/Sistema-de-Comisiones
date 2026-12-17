# Comisiones de ventas — mini-core SQL Server

Proyecto académico pequeño para filtrar ventas por un rango de fechas y calcular la comisión de cada venta. Está organizado con el patrón MVC en Node.js y usa SQL Server para almacenar vendedores, ventas y reglas.

## Video explicativo

[Ver el video del proyecto en YouTube](https://youtu.be/Q2Ih98I8owg)

El video quedó configurado como Público en YouTube.

## Ejecutar en Windows

1. Abre `comisiones.sql` en SQL Server Management Studio y ejecútalo para crear `ComisionesVentas`, las tablas relacionadas y datos de prueba.
2. Si la instancia SQL Server tiene otro nombre, cambia `server` en `config.js`.
3. Ejecuta `ejecutar.bat`. La aplicación abre `http://127.0.0.1:3001`.
4. Si la pantalla indica “Datos de prueba”, la página no logró conectar a SQL Server. No afirmes que la vista está conectada hasta ver “SQL Server”.

Requiere Node.js y `sqlcmd` con el controlador ODBC de SQL Server. Para autenticación SQL en hosting, define `SQL_SERVER`, `SQL_DATABASE`, `SQL_USER` y `SQL_PASSWORD` como variables de entorno protegidas. No guardes la contraseña en el repositorio. Si no defines usuario y contraseña, la ejecución local usa autenticación integrada de Windows.

## Estructura MVC

- `models/ventasModel.js` consulta SQL Server y prepara el detalle y el resumen.
- `controllers/ventasController.js` valida el rango de fechas y coordina la consulta.
- `views/ventasView.js` presenta el filtro y los resultados.
- `server.js` recibe las solicitudes HTTP.
- `comisiones.sql` crea la base, las tablas y datos pequeños de demostración.

Las tablas son `Vendedor`, `Ventas` y `Reglas`. `Ventas` tiene claves foráneas hacia las otras dos tablas. La comisión se calcula como monto multiplicado por porcentaje y dividido para cien. El rango incluye la fecha inicial y la final.

## Referencias

Documentación técnica consultada para este proyecto:

- [MVC como patrón (MDN)](https://developer.mozilla.org/es/docs/Glossary/MVC)
- [Node.js HTTP](https://nodejs.org/api/http.html)
- [Node.js Child Process](https://nodejs.org/api/child_process.html)
- [Restricciones de clave principal y clave externa en SQL Server](https://learn.microsoft.com/es-es/sql/relational-databases/tables/primary-and-foreign-key-constraints?view=sql-server-ver17)
- [Video sobre el patrón MVC en Node.js](https://youtu.be/dEXQErxl2oI)
- [Curso de Node.js y bases de datos con MVC](https://youtu.be/p1LreEA_vT4)

Este código aplica MVC como patrón en Node.js. No es ASP.NET MVC. Si la asignatura exige específicamente ASP.NET MVC, hay que adaptar la implementación al framework visto en clase.

## Enlaces de entrega

- Repositorio: https://github.com/LangleyRunner/Sistema-de-Comisiones
- Carpeta de este mini-core: https://github.com/LangleyRunner/Sistema-de-Comisiones/tree/main/sqlserver-mini-core
- Aplicación que ya está publicada: https://creative-twilight-9fe0c4.netlify.app

**Aviso sobre el despliegue:** la aplicación Netlify publicada corresponde a la versión SQLite del repositorio. No es un despliegue de este mini-core SQL Server. Esta carpeta SQL Server corre localmente hasta que se configure y publique una base SQL Server accesible desde internet.

## Contacto

- Nombre y apellido: [completar]
- Correo institucional: [completar]
- Correo personal: [completar, si el profesor lo solicita]
