INSERT INTO insumos (nombre, unidad_medida, stock_actual, stock_minimo, costo_unitario)
SELECT v.nombre, v.unidad_medida, v.stock_actual, v.stock_minimo, v.costo_unitario
FROM (VALUES
  ('Harina de Trigo Especial', 'kg', 180.00, 50.00, 3.20),
  ('Harina Panetonera Alta Proteína', 'kg', 95.00, 40.00, 4.10),
  ('Mantequilla sin Sal', 'kg', 28.00, 10.00, 18.50),
  ('Azúcar Blanca Refinada', 'kg', 85.00, 25.00, 3.80),
  ('Levadura Fresca de Panadería', 'kg', 6.50, 8.00, 14.00),
  ('Huevos Frescos de Granja', 'unidad', 420.00, 150.00, 0.55),
  ('Leche Entera Fresca', 'litro', 45.00, 15.00, 4.20),
  ('Pasas Negras sin Pepa', 'kg', 14.00, 18.00, 12.50),
  ('Frutas Confitadas Surtidas', 'kg', 22.00, 15.00, 11.00),
  ('Chispas de Chocolate Bitter', 'kg', 16.00, 8.00, 21.00),
  ('Esencia de Panetón y Azahar', 'litro', 3.50, 1.50, 38.00),
  ('Nueces Peladas Troceadas', 'kg', 5.00, 6.00, 34.00),
  ('Pirotines y Cajas de Panetón 900g', 'unidad', 140.00, 50.00, 1.80),
  ('Sal Yodada Fina', 'kg', 25.00, 5.00, 1.50)
) AS v(nombre, unidad_medida, stock_actual, stock_minimo, costo_unitario)
WHERE NOT EXISTS (
  SELECT 1 FROM insumos i WHERE LOWER(i.nombre) = LOWER(v.nombre)
);