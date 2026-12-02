WITH recetas(producto_nombre, insumo_nombre, cantidad_requerida) AS (
  VALUES
    -- Panetón Casero Tradicional 900g
    ('Panetón Casero Tradicional 900g', 'Harina Panetonera Alta Proteína', 0.420),
    ('Panetón Casero Tradicional 900g', 'Mantequilla sin Sal', 0.090),
    ('Panetón Casero Tradicional 900g', 'Azúcar Blanca Refinada', 0.110),
    ('Panetón Casero Tradicional 900g', 'Pasas Negras sin Pepa', 0.085),
    ('Panetón Casero Tradicional 900g', 'Frutas Confitadas Surtidas', 0.095),
    ('Panetón Casero Tradicional 900g', 'Huevos Frescos de Granja', 3.000),
    ('Panetón Casero Tradicional 900g', 'Pirotines y Cajas de Panetón 900g', 1.000),

    -- Panetón Casero con Chocochips 900g
    ('Panetón Casero con Chocochips 900g', 'Harina Panetonera Alta Proteína', 0.420),
    ('Panetón Casero con Chocochips 900g', 'Mantequilla sin Sal', 0.095),
    ('Panetón Casero con Chocochips 900g', 'Chispas de Chocolate Bitter', 0.140),
    ('Panetón Casero con Chocochips 900g', 'Huevos Frescos de Granja', 3.000),
    ('Panetón Casero con Chocochips 900g', 'Pirotines y Cajas de Panetón 900g', 1.000),

    -- Pan Navideño de Pasas y Nueces
    ('Pan Navideño de Pasas y Nueces', 'Harina de Trigo Especial', 0.090),
    ('Pan Navideño de Pasas y Nueces', 'Pasas Negras sin Pepa', 0.020),
    ('Pan Navideño de Pasas y Nueces', 'Nueces Peladas Troceadas', 0.015),
    ('Pan Navideño de Pasas y Nueces', 'Mantequilla sin Sal', 0.015),

    -- Biscocho Feliz de Vainilla
    ('Biscocho Feliz de Vainilla', 'Harina de Trigo Especial', 0.065),
    ('Biscocho Feliz de Vainilla', 'Azúcar Blanca Refinada', 0.020),
    ('Biscocho Feliz de Vainilla', 'Mantequilla sin Sal', 0.012),
    ('Biscocho Feliz de Vainilla', 'Huevos Frescos de Granja', 0.500)
)
INSERT INTO recetas_producto (producto_id, insumo_id, cantidad_requerida)
SELECT p.id, i.id, r.cantidad_requerida
FROM recetas r
INNER JOIN productos p ON LOWER(p.nombre) = LOWER(r.producto_nombre)
INNER JOIN insumos i ON LOWER(i.nombre) = LOWER(r.insumo_nombre)
WHERE NOT EXISTS (
  SELECT 1 FROM recetas_producto rp
  WHERE rp.producto_id = p.id AND rp.insumo_id = i.id
);