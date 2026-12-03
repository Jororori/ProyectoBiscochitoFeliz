WITH datos(nombre, categoria_nombre, precio_venta, costo_produccion) AS (
  VALUES
    -- Campaña Navideña (alta demanda en noviembre y diciembre)
    ('Panetón Casero Tradicional 900g', 'Campaña Navideña', 24.00, 12.20),
    ('Panetón Casero con Chocochips 900g', 'Campaña Navideña', 26.50, 13.50),
    ('Panetón Integral Artesanal 850g', 'Campaña Navideña', 25.50, 13.10),
    ('Mini Panetón Navideño 100g', 'Campaña Navideña', 4.50, 2.00),
    ('Pan Navideño de Pasas y Nueces', 'Campaña Navideña', 3.50, 1.55),
    ('Rosca Corona Navideña Glaseada', 'Campaña Navideña', 18.00, 8.80),

    -- Panes Tradicionales
    ('Pan Francés Crocante', 'Panes Tradicionales', 0.40, 0.16),
    ('Pan Ciabatta Artesanal', 'Panes Tradicionales', 0.60, 0.25),
    ('Pan de Yema Suave', 'Panes Tradicionales', 0.50, 0.20),
    ('Pan Integral con Ajonjolí', 'Panes Tradicionales', 0.60, 0.26),
    ('Pan Molde Blanco Familiar', 'Panes Tradicionales', 7.50, 3.60),

    -- Panes Dulces y Biscochos
    ('Biscocho Feliz de Vainilla', 'Panes Dulces y Biscochos', 1.50, 0.62),
    ('Biscocho de Naranja y Anís', 'Panes Dulces y Biscochos', 1.60, 0.68),
    ('Pan Caracol con Pasas', 'Panes Dulces y Biscochos', 1.80, 0.75),
    ('Cachito de Mantequilla', 'Panes Dulces y Biscochos', 1.50, 0.60),

    -- Pastelería y Salados
    ('Croissant de Mantequilla', 'Pastelería y Bollería', 3.20, 1.35),
    ('Keke Inglés con Frutas', 'Pastelería y Bollería', 14.00, 6.40),
    ('Empanada Hornea de Pollo', 'Empanadas y Salados', 4.50, 2.10)
)
INSERT INTO productos (nombre, categoria_id, precio_venta, costo_produccion, activo)
SELECT d.nombre,
       (SELECT id FROM categorias c WHERE LOWER(c.nombre) = LOWER(d.categoria_nombre) LIMIT 1),
       d.precio_venta,
       d.costo_produccion,
       true
FROM datos d
WHERE NOT EXISTS (
  SELECT 1 FROM productos p WHERE LOWER(p.nombre) = LOWER(d.nombre)
);