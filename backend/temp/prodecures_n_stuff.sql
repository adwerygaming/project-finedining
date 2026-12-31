DELIMITER $$

CREATE FUNCTION fn_has_reservation_conflict(
    p_id_meja INT,
    p_date DATE,
    p_time TIME
)
RETURNS BOOLEAN
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_start DATETIME;
    DECLARE v_end DATETIME;
    DECLARE v_count INT DEFAULT 0;

    SET v_start = TIMESTAMP(p_date, p_time);
    SET v_end = DATE_ADD(v_start, INTERVAL 95 MINUTE);

    SELECT COUNT(*)
    INTO v_count
    FROM reservations r
    WHERE r.id_meja = p_id_meja
      AND r.status IN ('pending', 'confirmed', 'seated')
      AND r.tgl_jam < v_end
      AND DATE_ADD(r.tgl_jam, INTERVAL 95 MINUTE) > v_start;

    RETURN v_count > 0;
END$$

DELIMITER ;


DELIMITER $$

CREATE FUNCTION fn_next_kode_booking()
RETURNS VARCHAR(50)
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_next_id INT;
    DECLARE v_date_part VARCHAR(8);

    SELECT IFNULL(MAX(id_reservasi), 0) + 1
    INTO v_next_id
    FROM reservations;

    SET v_date_part = DATE_FORMAT(CURDATE(), '%Y%m%d');

    RETURN CONCAT('BK-', v_date_part, '-', LPAD(v_next_id, 4, '0'));
END$$

DELIMITER ;

DROP PROCEDURE IF EXISTS sp_create_reservation;

DELIMITER $$

CREATE PROCEDURE sp_create_reservation(
    IN p_kode_booking VARCHAR(50),
    IN p_user_id VARCHAR(255),
    IN p_id_meja INT,
    IN p_tgl_jam DATETIME,
    IN p_jml_tamu INT
)
BEGIN
    DECLARE v_id_reservasi INT;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    IF p_kode_booking IS NULL OR p_kode_booking = '' THEN
        SET p_kode_booking = fn_next_kode_booking();
    END IF;

    INSERT INTO reservations (kode_booking, tgl_jam, jml_tamu, status, user_id, id_meja)
    VALUES (p_kode_booking, p_tgl_jam, p_jml_tamu, 'pending', p_user_id, p_id_meja);

    SET v_id_reservasi = LAST_INSERT_ID();

    COMMIT;

    -- Return exact original table format
    SELECT * FROM reservations WHERE id_reservasi = v_id_reservasi;
END$$

DELIMITER ;

CREATE OR REPLACE VIEW v_available_tables AS
SELECT
    id_meja,
    no_meja,
    kapasitas,
    zona,
    status
FROM tables
WHERE status = 'available'
ORDER BY id_meja ASC;

DELIMITER $$

CREATE FUNCTION fn_next_table_id()
RETURNS INT
NOT DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_next_id INT;

    SELECT COALESCE(MAX(id_meja), 0) + 1
    INTO v_next_id
    FROM tables;

    RETURN v_next_id;
END$$

DELIMITER ;

DELIMITER $$

CREATE PROCEDURE sp_create_table(
    IN p_kapasitas INT,
    IN p_zona VARCHAR(20),
    IN p_status VARCHAR(20)
)
BEGIN
    DECLARE v_next_id INT;
    DECLARE v_prefix VARCHAR(10);
    DECLARE v_no_meja VARCHAR(50);

    -- 1. Check next id first
    SET v_next_id = fn_next_table_id();

    -- 2. Determine prefix based on zona
    SET v_prefix = CASE p_zona
        WHEN 'indoor' THEN 'IND'
        WHEN 'outdoor' THEN 'OUT'
        WHEN 'vip' THEN 'VIP'
        ELSE 'TEST'
    END;

    -- 3. Build no_meja (e.g., IND-01, VIP-07)
    SET v_no_meja = CONCAT(v_prefix, '-', LPAD(v_next_id, 2, '0'));

    -- 4. Insert record with matching id_meja
    INSERT INTO tables (id_meja, no_meja, kapasitas, zona, status)
    VALUES (v_next_id, v_no_meja, p_kapasitas, p_zona, COALESCE(p_status, 'available'));

    -- 5. Return the newly created table
    SELECT * FROM tables WHERE id_meja = v_next_id;
END$$

DELIMITER ;

DROP PROCEDURE IF EXISTS sp_create_payment;

DELIMITER $$

CREATE PROCEDURE sp_create_payment(
    IN p_user_id VARCHAR(255),
    IN p_id_order INT,
    IN p_metode VARCHAR(20),
    IN p_jml_bayar DECIMAL(12, 2),
    IN p_jenis_bayar VARCHAR(20),
    IN p_qr_code_url TEXT
)
BEGIN
    DECLARE v_id_bayar INT;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    INSERT INTO payments (status_bayar, metode, jml_bayar, user_id, id_order, jenis_bayar, qr_code_url)
    VALUES ('pending', p_metode, p_jml_bayar, p_user_id, p_id_order, p_jenis_bayar, p_qr_code_url);

    SET v_id_bayar = LAST_INSERT_ID();

    COMMIT;

    -- Return exact original table format
    SELECT * FROM payments WHERE id_bayar = v_id_bayar;
END$$

DELIMITER ;

DROP FUNCTION IF EXISTS fn_next_no_order;

DELIMITER $$

CREATE FUNCTION fn_next_no_order()
RETURNS VARCHAR(100)
NOT DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_next_id INT;
    DECLARE v_ts_part VARCHAR(14);

    SELECT IFNULL(MAX(id_order), 0) + 1
    INTO v_next_id
    FROM orders;

    SET v_ts_part = DATE_FORMAT(NOW(), '%Y%m%d%H%i%s');

    RETURN CONCAT('ORD-', v_ts_part, '-', LPAD(v_next_id, 4, '0'));
END$$

DELIMITER ;

DROP PROCEDURE IF EXISTS sp_create_preorder_for_reservation;

DELIMITER $$

CREATE PROCEDURE sp_create_preorder_for_reservation(
    IN p_no_order VARCHAR(100),
    IN p_id_reservasi INT,
    IN p_id_kategori INT,
    IN p_jml_tamu INT
)
BEGIN
    DECLARE v_id_order INT;
    DECLARE v_id_meja INT;
    DECLARE v_total_harga DECIMAL(12, 2);

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    -- 1. Get the table assigned to this reservation
    SELECT id_meja INTO v_id_meja
    FROM reservations
    WHERE id_reservasi = p_id_reservasi
    LIMIT 1;

    IF v_id_meja IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Reservation not found';
    END IF;

    -- 2. Fallback if no_order wasn't passed from Express
    IF p_no_order IS NULL OR p_no_order = '' THEN
        SET p_no_order = fn_next_no_order();
    END IF;

    -- 3. Calculate total from available menus in the chosen theme
    SELECT IFNULL(SUM(harga * p_jml_tamu), 0)
    INTO v_total_harga
    FROM menus
    WHERE id_kategori = p_id_kategori
      AND tersedia = 1;

    -- 4. Insert pre-order as 'draft' (not sent to kitchen yet)
    INSERT INTO orders (no_order, tipe_order, status_order, total_harga, id_reservasi, id_meja)
    VALUES (p_no_order, 'pre_order', 'draft', v_total_harga, p_id_reservasi, v_id_meja);

    SET v_id_order = LAST_INSERT_ID();

    -- 5. Expand all available dishes from the theme into order_items
    INSERT INTO order_items (id_order, id_menu, qty, subtotal)
    SELECT
        v_id_order,
        m.id_menu,
        p_jml_tamu,
        m.harga * p_jml_tamu
    FROM menus m
    WHERE m.id_kategori = p_id_kategori
      AND m.tersedia = 1;

    COMMIT;

    -- 6. Return the newly created order row
    SELECT * FROM orders WHERE id_order = v_id_order;
END$$

DELIMITER ;
