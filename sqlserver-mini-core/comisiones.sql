/*
   Base de datos sencilla para el mini-core de comisiones.
   Motor: Microsoft SQL Server
   Supuesto del ejercicio: cada venta guarda la regla que se aplicó.
*/

IF DB_ID('ComisionesVentas') IS NULL
    CREATE DATABASE ComisionesVentas;
GO

USE ComisionesVentas;
GO

IF OBJECT_ID('dbo.Vendedor', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Vendedor
    (
        VendedorId INT IDENTITY(1,1) PRIMARY KEY,
        Nombre NVARCHAR(80) NOT NULL,
        Apellido NVARCHAR(80) NOT NULL,
        Correo NVARCHAR(120) NULL,
        Activo BIT NOT NULL CONSTRAINT DF_Vendedor_Activo DEFAULT (1)
    );
END;
GO

IF OBJECT_ID('dbo.Reglas', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Reglas
    (
        ReglaId INT IDENTITY(1,1) PRIMARY KEY,
        Nombre NVARCHAR(80) NOT NULL,
        PorcentajeComision DECIMAL(5,2) NOT NULL,
        Activa BIT NOT NULL CONSTRAINT DF_Reglas_Activa DEFAULT (1),
        CONSTRAINT CK_Reglas_Porcentaje CHECK (PorcentajeComision >= 0 AND PorcentajeComision <= 100)
    );
END;
GO

IF OBJECT_ID('dbo.Ventas', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Ventas
    (
        VentaId INT IDENTITY(1,1) PRIMARY KEY,
        VendedorId INT NOT NULL,
        ReglaId INT NOT NULL,
        FechaVenta DATE NOT NULL,
        Descripcion NVARCHAR(150) NOT NULL,
        Monto DECIMAL(10,2) NOT NULL,
        CONSTRAINT CK_Ventas_Monto CHECK (Monto >= 0),
        CONSTRAINT FK_Ventas_Vendedor FOREIGN KEY (VendedorId) REFERENCES dbo.Vendedor(VendedorId),
        CONSTRAINT FK_Ventas_Reglas FOREIGN KEY (ReglaId) REFERENCES dbo.Reglas(ReglaId)
    );
END;
GO

/* Datos pequeños para probar la consulta. */
IF NOT EXISTS (SELECT 1 FROM dbo.Vendedor)
BEGIN
    INSERT INTO dbo.Vendedor (Nombre, Apellido, Correo)
    VALUES ('Ana', 'Pérez', 'ana.perez@ejemplo.com'),
           ('Luis', 'Mora', 'luis.mora@ejemplo.com');
END;

IF NOT EXISTS (SELECT 1 FROM dbo.Reglas)
BEGIN
    INSERT INTO dbo.Reglas (Nombre, PorcentajeComision)
    VALUES ('Comisión general', 5.00),
           ('Comisión especial', 8.00);
END;

IF NOT EXISTS (SELECT 1 FROM dbo.Ventas)
BEGIN
    INSERT INTO dbo.Ventas (VendedorId, ReglaId, FechaVenta, Descripcion, Monto)
    VALUES (1, 1, '2026-10-03', 'Venta de teclado', 100.00),
           (1, 2, '2026-10-15', 'Venta de monitor', 250.00),
           (2, 1, '2026-10-15', 'Venta de mouse', 50.00),
           (2, 1, '2026-11-02', 'Venta de impresora', 300.00);
END;
GO

/* Cambia las fechas para filtrar otro período. Ambas fechas se incluyen. */
DECLARE @FechaInicio DATE = '2026-10-01';
DECLARE @FechaFin DATE = '2026-10-31';

SELECT
    v.VentaId,
    CONCAT(d.Nombre, ' ', d.Apellido) AS Vendedor,
    v.FechaVenta,
    v.Descripcion,
    v.Monto,
    r.Nombre AS ReglaAplicada,
    r.PorcentajeComision,
    CAST(v.Monto * r.PorcentajeComision / 100.0 AS DECIMAL(10,2)) AS Comision
FROM dbo.Ventas AS v
INNER JOIN dbo.Vendedor AS d ON d.VendedorId = v.VendedorId
INNER JOIN dbo.Reglas AS r ON r.ReglaId = v.ReglaId
WHERE v.FechaVenta >= @FechaInicio
  AND v.FechaVenta <= @FechaFin
ORDER BY v.FechaVenta, d.Apellido, d.Nombre;
GO

/* Resumen por vendedor para el mismo rango de fechas. */
DECLARE @Desde DATE = '2026-10-01';
DECLARE @Hasta DATE = '2026-10-31';

SELECT
    CONCAT(d.Nombre, ' ', d.Apellido) AS Vendedor,
    COUNT(*) AS CantidadVentas,
    SUM(v.Monto) AS TotalVendido,
    SUM(v.Monto * r.PorcentajeComision / 100.0) AS TotalComision
FROM dbo.Ventas AS v
INNER JOIN dbo.Vendedor AS d ON d.VendedorId = v.VendedorId
INNER JOIN dbo.Reglas AS r ON r.ReglaId = v.ReglaId
WHERE v.FechaVenta >= @Desde
  AND v.FechaVenta <= @Hasta
GROUP BY d.Nombre, d.Apellido
ORDER BY d.Apellido, d.Nombre;
GO
