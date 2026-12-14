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