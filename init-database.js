#!/usr/bin/env node

/**
 * 数据库初始化脚本
 * 用于手动创建数据库和表结构
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '123456',
  database: process.env.DB_NAME || 'prop_firm_system'
};

async function initDatabase() {
  let connection;
  
  try {
    console.log('🔄 开始初始化数据库...');
    
    // 1. 连接到MySQL服务器（不指定数据库）
    console.log('📡 连接到MySQL服务器...');
    const tempConfig = { ...dbConfig };
    delete tempConfig.database;
    connection = await mysql.createConnection(tempConfig);
    
    // 2. 创建数据库
    console.log(`🗄️  创建数据库: ${dbConfig.database}`);
    await connection.execute(`CREATE DATABASE IF NOT EXISTS ${dbConfig.database} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    console.log('✅ 数据库创建成功');
    
    // 3. 使用数据库
    await connection.execute(`USE ${dbConfig.database}`);
    console.log('✅ 切换到目标数据库');
    
    // 4. 创建用户表
    console.log('👥 创建用户表...');
    await connection.execute(`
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
    console.log('✅ 用户表创建成功');
    
    // 5. 创建prop firm表
    console.log('🏢 创建Prop Firm表...');
    await connection.execute(`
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
    console.log('✅ Prop Firm表创建成功');
    
    // 6. 创建prop firm账号表
    console.log('💼 创建Prop Account表...');
    await connection.execute(`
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
    console.log('✅ Prop Account表创建成功');
    
    // 7. 插入默认用户
    console.log('👤 插入默认用户...');
    await connection.execute(`
      INSERT IGNORE INTO users (username, email, password, role) VALUES
      ('admin', 'admin@propfirm.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin'),
      ('user', 'user@propfirm.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user')
    `);
    console.log('✅ 默认用户创建成功');
    
    // 8. 插入示例Prop Firm数据
    console.log('📊 插入示例数据...');
    await connection.execute(`
      INSERT IGNORE INTO prop_firms (
        name, website, description, leverage_forex, leverage_gold,
        drawdown_type, daily_drawdown, overall_drawdown, profit_target,
        profit_target_bonus, overnight_allowed, weekend_allowed, news_rules,
        risk_recommendations, refund_policy, withdrawal_cycle, withdrawal_method,
        withdrawal_recommendations, status
      ) VALUES
      (
        'FTMO (Swing)',
        'https://ftmo.com',
        'FTMO摇摆账户，允许隔夜和隔周持仓，无新闻限制',
        30, 10, 'static', 5.00, 10.00, 10.00, 5.00,
        true, true, '无任何新闻规则',
        '被认定梭哈可能被限制1%规则',
        '第一次出金退',
        '每14天',
        '加密电汇',
        '只有FTMO能承担大额出金的压力',
        'active'
      ),
      (
        'FTMO (标准)',
        'https://ftmo.com',
        'FTMO标准账户，禁止新闻前后2分钟开仓平仓',
        30, 10, 'static', 5.00, 10.00, 10.00, 5.00,
        true, false, '禁止新闻前后2分钟开仓平仓',
        '被认定梭哈可能被限制1%规则',
        '第一次出金退',
        '每14天',
        '加密电汇',
        '只有FTMO能承担大额出金的压力',
        'active'
      ),
      (
        'TTP (一步Prime)',
        'https://the5ers.com',
        'TTP一步Prime账户，静态回撤规则',
        30, 10, 'static', 4.00, 7.00, 10.00, 0.00,
        true, false, '100k和200k账户禁止红色新闻前后2分钟开仓与平仓',
        '保证金超过30%和单笔交易风险超过2%会被警告',
        '无退款政策',
        '每月',
        '电汇',
        '需要交易至少2个产品',
        'active'
      )
    `);
    console.log('✅ 示例数据插入成功');
    
    // 9. 显示统计信息
    const [userCount] = await connection.execute('SELECT COUNT(*) as count FROM users');
    const [firmCount] = await connection.execute('SELECT COUNT(*) as count FROM prop_firms');
    
    console.log('\n🎉 数据库初始化完成！');
    console.log(`📊 统计信息:`);
    console.log(`   - 用户数量: ${userCount[0].count}`);
    console.log(`   - Prop Firm数量: ${firmCount[0].count}`);
    console.log('\n🔑 默认账户:');
    console.log('   管理员: admin / admin123');
    console.log('   普通用户: user / user123');
    
  } catch (error) {
    console.error('❌ 数据库初始化失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// 运行初始化
if (require.main === module) {
  initDatabase();
}

module.exports = initDatabase;
