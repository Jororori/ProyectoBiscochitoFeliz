INSERT INTO categorias (nombre, descripcion)
SELECT v.nombre, v.descripcion
FROM (VALUES
  ('Panes Tradicionales', 'Panes de consumo diario como francés, ciabatta y yema'),
  ('Panes Dulces y Biscochos', 'Biscochos, caracoles y panes suaves dulces'),
  ('Campaña Navideña', 'Panetones caseros, roscas y panes especiales de noviembre y diciembre'),
  ('Pastelería y Bollería', 'Croissants, kekes y bocaditos horneados'),
  ('Empanadas y Salados', 'Empanadas horneadas y bocaditos salados')
) AS v(nombre, descripcion)
WHERE NOT EXISTS (
  SELECT 1 FROM categorias c WHERE LOWER(c.nombre) = LOWER(v.nombre)
);

INSERT INTO temporadas (nombre, fecha_inicio, fecha_fin)
SELECT v.nombre, v.fecha_inicio::date, v.fecha_fin::date
FROM (VALUES
  ('Pre-Campaña Navideña', '2026-11-01', '2026-11-30'),
  ('Campaña Navideña', '2026-12-01', '2026-12-31'),
  ('Temporada Escolar', '2026-03-01', '2026-03-31'),
  ('Fiestas Patrias', '2026-07-15', '2026-07-31')
) AS v(nombre, fecha_inicio, fecha_fin)
WHERE NOT EXISTS (
  SELECT 1 FROM temporadas t WHERE LOWER(t.nombre) = LOWER(v.nombre)
);