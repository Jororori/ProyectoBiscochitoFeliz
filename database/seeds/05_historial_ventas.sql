DO $$
DECLARE
  v_usuario_id INT;
  v_fecha DATE;
  v_venta_id INT;
  v_total NUMERIC(12,2);
  v_mes INT;
  v_dia INT;
  v_dow INT;
  v_cant INT;
  v_subtotal NUMERIC(12,2);
  prod RECORD;
BEGIN
  -- Evita duplicar si ya existen ventas históricas cargadas
  IF (SELECT COUNT(*) FROM ventas) >= 20 THEN
    RAISE NOTICE 'Ya existen ventas registradas, se omite el seed histórico.';
    RETURN;
  END IF;

  SELECT id INTO v_usuario_id FROM usuarios ORDER BY id ASC LIMIT 1;

  FOR v_fecha IN
    SELECT generate_series(CURRENT_DATE - INTERVAL '365 days', CURRENT_DATE - INTERVAL '1 day', INTERVAL '1 day')::date
  LOOP
    v_mes := EXTRACT(MONTH FROM v_fecha);
    v_dia := EXTRACT(DAY FROM v_fecha);
    v_dow := EXTRACT(DOW FROM v_fecha); -- 0=Domingo, 6=Sábado
    v_total := 0;

    INSERT INTO ventas (fecha, usuario_id, total)
    VALUES (v_fecha, v_usuario_id, 0)
    RETURNING id INTO v_venta_id;

    FOR prod IN
      SELECT p.id, p.nombre, p.precio_venta, COALESCE(c.nombre, '') AS categoria
      FROM productos p
      LEFT JOIN categorias c ON c.id = p.categoria_id
      WHERE p.activo = true
    LOOP
      v_cant := 0;

      -- Productos de Campaña Navideña: pico fuerte en noviembre y diciembre
      IF prod.categoria ILIKE '%navide%' OR prod.nombre ILIKE '%panet%' OR prod.nombre ILIKE '%navid%' OR prod.nombre ILIKE '%rosca%' THEN
        IF v_mes = 12 THEN
          v_cant := 22 + FLOOR(random() * 24)::int;
          IF v_dia BETWEEN 15 AND 24 THEN
            v_cant := v_cant + 18 + FLOOR(random() * 15)::int;
          END IF;
        ELSIF v_mes = 11 THEN
          v_cant := 8 + FLOOR(random() * 14)::int;
        ELSIF random() < 0.15 THEN
          v_cant := 1 + FLOOR(random() * 2)::int;
        END IF;

      -- Panes tradicionales de bajo precio unitario: alto volumen diario
      ELSIF prod.precio_venta <= 1.00 THEN
        v_cant := 45 + FLOOR(random() * 40)::int;
        IF v_dow IN (0, 6) THEN
          v_cant := ROUND(v_cant * 1.25)::int;
        END IF;

      -- Biscochos, pastelería y salados
      ELSE
        v_cant := 10 + FLOOR(random() * 18)::int;
        IF v_dow IN (0, 6) THEN
          v_cant := ROUND(v_cant * 1.30)::int;
        END IF;
        IF v_mes IN (7, 12) THEN
          v_cant := ROUND(v_cant * 1.20)::int;
        END IF;
      END IF;

      IF v_cant > 0 THEN
        v_subtotal := ROUND((v_cant * prod.precio_venta)::numeric, 2);
        INSERT INTO detalle_ventas (venta_id, producto_id, cantidad, precio_unitario, subtotal)
        VALUES (v_venta_id, prod.id, v_cant, prod.precio_venta, v_subtotal);
        v_total := v_total + v_subtotal;
      END IF;
    END LOOP;

    UPDATE ventas SET total = v_total WHERE id = v_venta_id;
  END LOOP;
END $$;