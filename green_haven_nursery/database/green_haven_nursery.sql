CREATE DATABASE IF NOT EXISTS green_haven_nursery
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

  USE green_haven_nursery;

CREATE TABLE IF NOT EXISTS plants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    category VARCHAR(50) NOT NULL,
    price INT NOT NULL,
    in_stock TINYINT(1) NOT NULL DEFAULT 1,
    description TEXT
);

CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_name VARCHAR(120) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    address TEXT NOT NULL,
    items_json TEXT NOT NULL,
    total_price INT NOT NULL,
    order_method VARCHAR(20) NOT NULL DEFAULT 'Website',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS inquiries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO plants (name, category, price, in_stock, description) VALUES
('Money Plant', 'Indoor', 150, 1, 'Easy-to-grow trailing vine that thrives in low to bright indirect light.'),
('Rose Plant', 'Flowering', 200, 1, 'Classic flowering plant that prefers 4–6 hours of direct sunlight daily.'),
('Snake Plant', 'Indoor', 250, 1, 'Low-maintenance indoor plant that tolerates low water and low light.'),
('Aloe Vera', 'Succulent', 120, 1, 'Hardy medicinal succulent; water only after the top soil dries out.'),
('Hibiscus (Jaswand)', 'Flowering', 180, 1, 'Vibrant flowering shrub needing bright sun and regular watering.'),
('Areca Palm', 'Outdoor', 350, 1, 'Lush tropical palm ideal for balconies, patios, and home gardens.'),
('Jade Plant', 'Succulent', 220, 1, 'Compact succulent with thick glossy leaves and minimal care needs.'),
('Tulsi (Holy Basil)', 'Outdoor', 100, 1, 'Traditional aromatic herb best suited for sunny outdoor spaces.');