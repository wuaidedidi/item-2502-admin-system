-- 设置字符集
SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

-- 创建数据库
CREATE DATABASE IF NOT EXISTS admin_system 
  CHARACTER SET utf8mb4 
  COLLATE utf8mb4_unicode_ci;

USE admin_system;

-- 创建用户表
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  nickname VARCHAR(50) DEFAULT '',
  email VARCHAR(100) DEFAULT NULL,
  phone VARCHAR(20) DEFAULT NULL,
  avatar VARCHAR(255) DEFAULT '',
  role ENUM('admin', 'user') DEFAULT 'user',
  status ENUM('active', 'disabled') DEFAULT 'active',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_username (username),
  INDEX idx_role (role),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建商品表
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  stock INT NOT NULL DEFAULT 0,
  category VARCHAR(50) DEFAULT '未分类',
  image VARCHAR(255) DEFAULT '',
  status ENUM('on_sale', 'off_sale') DEFAULT 'on_sale',
  created_by INT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_name (name),
  INDEX idx_category (category),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 插入默认管理员账户
-- 密码: 123456 (使用 bcrypt 加密)
INSERT INTO users (username, password, nickname, email, role, status) VALUES
('admin', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt/Ti0y', '系统管理员', 'admin@example.com', 'admin', 'active'),
('user', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt/Ti0y', '普通用户', 'user@example.com', 'user', 'active')
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;

-- 插入示例商品数据
INSERT INTO products (name, description, price, stock, category, status, created_by) VALUES
('iPhone 15 Pro', '最新款苹果手机，A17 Pro芯片，钛金属边框', 8999.00, 100, '手机数码', 'on_sale', 1),
('MacBook Pro 14', 'M3 Pro芯片，14英寸Liquid视网膜XDR显示屏', 16999.00, 50, '电脑办公', 'on_sale', 1),
('AirPods Pro 2', '第二代主动降噪无线耳机', 1899.00, 200, '手机数码', 'on_sale', 1),
('iPad Air 5', 'M1芯片，10.9英寸全面屏', 4799.00, 80, '电脑办公', 'on_sale', 1),
('Apple Watch Ultra 2', '户外探险智能手表，双频GPS', 6499.00, 30, '智能穿戴', 'on_sale', 1),
('小米14 Pro', '骁龙8 Gen3芯片，徕卡镜头', 4999.00, 150, '手机数码', 'on_sale', 1),
('华为 MatePad Pro', '鸿蒙系统平板电脑', 5499.00, 60, '电脑办公', 'on_sale', 1),
('索尼 WH-1000XM5', '旗舰降噪头戴式耳机', 2699.00, 120, '手机数码', 'on_sale', 1),
('戴尔 U2723QE', '27英寸4K专业显示器', 4299.00, 40, '电脑办公', 'on_sale', 1),
('罗技 MX Master 3S', '旗舰无线办公鼠标', 799.00, 300, '电脑办公', 'on_sale', 1)
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;
