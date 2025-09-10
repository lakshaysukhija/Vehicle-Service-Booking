-- Seed minimal data
USE vehicle_service;
INSERT INTO customers (name, phone, email) VALUES ('Alice', '+10000000001', 'alice@example.com');
INSERT INTO slots (start_time, end_time, is_booked) VALUES
  (DATE_ADD(NOW(), INTERVAL 1 HOUR), DATE_ADD(NOW(), INTERVAL 2 HOUR), 0),
  (DATE_ADD(NOW(), INTERVAL 3 HOUR), DATE_ADD(NOW(), INTERVAL 4 HOUR), 0);
INSERT INTO vehicles (customer_id, make, model, year, registration_no)
VALUES (1, 'Toyota', 'Corolla', 2018, 'ABC-1234');
