BEGIN;

DO $$
DECLARE
    v_usuario_id   INTEGER;
    v_venta_id     INTEGER;
    v_fecha        DATE;
    v_dia_semana   INTEGER;
    v_mes          INTEGER;
    v_factor_dia   NUMERIC;
    v_factor_mes   NUMERIC;
    v_num_items    INTEGER;
    v_base         INTEGER;
    v_cantidad     INTEGER;
    v_subtotal     NUMERIC(12,2);
    v_total_venta  NUMERIC(12,2);
    v_prod         RECORD;
    i              INTEGER;
BEGIN
    -- 1. Usar un usuario existente (si no existe ninguno, crea el admin base)
    SELECT id INTO v_usuario_id FROM usuarios ORDER BY id ASC LIMIT 1;

    IF v_usuario_id IS NULL THEN
        INSERT INTO roles (nombre) VALUES ('Administrador') ON CONFLICT (nombre) DO NOTHING;
        INSERT INTO usuarios (nombre, email, password_hash, rol_id, activo)
        VALUES (
            'Administrador General',
            'admin@biscochitofeliz.com',
            '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
            (SELECT id FROM roles WHERE nombre = 'Administrador' LIMIT 1),
            TRUE
        )
        RETURNING id INTO v_usuario_id;
    END IF;

    -- Verificar que existan productos activos en el catálogo
    IF NOT EXISTS (SELECT 1 FROM productos WHERE activo = TRUE) THEN
        RAISE EXCEPTION 'No hay productos activos en la tabla productos. Carga primero el catálogo.';
    END IF;

    -- 2. Insertar 1,000 ventas distribuidas entre el 2026-01-01 y el 2026-12-31
    FOR i IN 1..1000 LOOP
        v_fecha := DATE '2026-01-01' + ((i - 1) * 364 / 999);
        v_dia_semana := EXTRACT(DOW FROM v_fecha)::INTEGER; -- 0=Domingo, 6=Sábado
        v_mes := EXTRACT(MONTH FROM v_fecha)::INTEGER;

        -- Aumento de demanda en viernes y fines de semana
        IF v_dia_semana IN (0, 6) THEN
            v_factor_dia := 1.35;
        ELSIF v_dia_semana = 5 THEN
            v_factor_dia := 1.15;
        ELSE
            v_factor_dia := 1.00;
        END IF;

        INSERT INTO ventas (fecha, usuario_id, total)
        VALUES (v_fecha, v_usuario_id, 0)
        RETURNING id INTO v_venta_id;

        v_total_venta := 0;
        -- Cada venta incluye entre 2 y 4 productos distintos
        v_num_items := 2 + floor(random() * 3)::INTEGER;

        FOR v_prod IN
            SELECT p.id, p.nombre, p.precio_venta, COALESCE(c.nombre, '') AS categoria
            FROM productos p
            LEFT JOIN categorias c ON c.id = p.categoria_id
            WHERE p.activo = TRUE
            ORDER BY random()
            LIMIT v_num_items
        LOOP
            -- Demanda base y estacionalidad según categoría/nombre
            IF LOWER(v_prod.nombre) LIKE '%panet%'
               OR LOWER(v_prod.nombre) LIKE '%navid%'
               OR LOWER(v_prod.categoria) LIKE '%navid%' THEN
                v_base := 18;
                IF v_mes = 12 THEN
                    v_factor_mes := 3.20; -- Campaña navideña
                ELSIF v_mes = 11 THEN
                    v_factor_mes := 1.85; -- Pre-campaña noviembre
                ELSE
                    v_factor_mes := 0.25; -- Temporada normal
                END IF;
            ELSIF LOWER(v_prod.categoria) LIKE '%pan%' THEN
                v_base := 45;
                v_factor_mes := CASE WHEN v_mes IN (7, 12) THEN 1.25 ELSE 1.00 END;
            ELSIF LOWER(v_prod.categoria) LIKE '%empanad%' THEN
                v_base := 14;
                v_factor_mes := CASE WHEN v_mes IN (3, 7) THEN 1.25 ELSE 1.00 END;
            ELSE
                v_base := 8;
                v_factor_mes := CASE WHEN v_mes IN (5, 7, 12) THEN 1.35 ELSE 1.00 END;
            END IF;

            -- Variación aleatoria realista (+/- 20%)
            v_cantidad := GREATEST(1, ROUND(v_base * v_factor_dia * v_factor_mes * (0.80 + random() * 0.40))::INTEGER);
            v_subtotal := ROUND((v_cantidad * v_prod.precio_venta)::NUMERIC, 2);
            v_total_venta := v_total_venta + v_subtotal;

            INSERT INTO detalle_ventas (venta_id, producto_id, cantidad, precio_unitario, subtotal)
            VALUES (v_venta_id, v_prod.id, v_cantidad, v_prod.precio_venta, v_subtotal);
        END LOOP;

        UPDATE ventas SET total = v_total_venta WHERE id = v_venta_id;
    END LOOP;
END $$;

COMMIT;