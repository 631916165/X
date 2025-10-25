const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '123456',
  database: process.env.DB_NAME || 'prop_firm_system',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

// 创建数据库（如果不存在）
const createDatabase = async () => {
  try {
    // 先连接到MySQL服务器（不指定数据库）
    const tempConfig = { ...dbConfig };
    delete tempConfig.database;
    const tempConnection = await mysql.createConnection(tempConfig);
    
    // 创建数据库
    await tempConnection.execute(`CREATE DATABASE IF NOT EXISTS ${dbConfig.database} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    console.log(`✅ 数据库 ${dbConfig.database} 创建成功`);
    
    await tempConnection.end();
  } catch (error) {
    console.error('❌ 数据库创建失败:', error.message);
    throw error;
  }
};

// 创建连接池
const pool = mysql.createPool(dbConfig);

// 测试数据库连接
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ 数据库连接成功');
    connection.release();
  } catch (error) {
    console.error('❌ 数据库连接失败:', error.message);
  }
};

// 初始化数据库表
const initDatabase = async () => {
  try {
    // 创建用户表
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role ENUM('admin', 'user') DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // 创建prop firm表
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS prop_firms (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        website VARCHAR(255),
        description TEXT,
        leverage_forex INT DEFAULT 30,
        leverage_gold INT DEFAULT 10,
        drawdown_type ENUM('static', 'dynamic', 'pseudo-static') DEFAULT 'static',
        daily_drawdown DECIMAL(5,2) DEFAULT 5.00,
        overall_drawdown DECIMAL(5,2) DEFAULT 10.00,
        profit_target DECIMAL(5,2) DEFAULT 10.00,
        profit_target_bonus DECIMAL(5,2) DEFAULT 5.00,
        overnight_allowed BOOLEAN DEFAULT true,
        weekend_allowed BOOLEAN DEFAULT false,
        news_rules TEXT,
        risk_recommendations TEXT,
        refund_policy TEXT,
        withdrawal_cycle VARCHAR(50),
        withdrawal_method VARCHAR(100),
        withdrawal_recommendations TEXT,
        status ENUM('active', 'inactive') DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // 创建prop firm账号表
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS prop_accounts (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        prop_firm_id INT NOT NULL,
        account_name VARCHAR(100) NOT NULL,
        account_type ENUM('assessment', 'funded', 'swing', 'standard') NOT NULL,
        account_size DECIMAL(12,2) NOT NULL,
        current_balance DECIMAL(12,2) DEFAULT 0.00,
        profit_target DECIMAL(12,2),
        max_drawdown DECIMAL(12,2),
        current_drawdown DECIMAL(12,2) DEFAULT 0.00,
        status ENUM('active', 'paused', 'terminated', 'completed') DEFAULT 'active',
        start_date DATE,
        end_date DATE,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (prop_firm_id) REFERENCES prop_firms(id) ON DELETE CASCADE
      )
    `);

    console.log('✅ 数据库表初始化完成');
  } catch (error) {
    console.error('❌ 数据库表初始化失败:', error.message);
  }
};

module.exports = {
  pool,
  createDatabase,
  testConnection,
  initDatabase
};
