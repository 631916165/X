const mysql = require('mysql2/promise');

// 数据库配置
const dbConfig = {
  host: '47.104.142.214',
  user: 'root',
  password: 'your_password_here', // 请替换为您的实际密码
  database: 'prop_firm_system',
  charset: 'utf8mb4'
};

async function createMT5Tables() {
  let connection;
  
  try {
    console.log('🔗 连接到数据库...');
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ 数据库连接成功');
    
    // 创建MT5信号表
    console.log('\n📊 创建MT5信号表...');
    const createMT5SignalsTable = `
      CREATE TABLE IF NOT EXISTS mt5_signals (
        id INT AUTO_INCREMENT PRIMARY KEY,
        signal_id VARCHAR(100) NOT NULL UNIQUE,
        data TEXT NOT NULL,
        timestamp BIGINT NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_signal_id (signal_id),
        INDEX idx_updated_at (updated_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `;
    
    await connection.execute(createMT5SignalsTable);
    console.log('✅ MT5信号表创建成功');
    
    // 创建MT5持仓表
    console.log('\n📈 创建MT5持仓表...');
    const createMT5PositionsTable = `
      CREATE TABLE IF NOT EXISTS mt5_positions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        signal_id VARCHAR(100) NOT NULL,
        ticket VARCHAR(50) NOT NULL,
        symbol VARCHAR(20) NOT NULL,
        type ENUM('BUY', 'SELL') NOT NULL,
        volume DECIMAL(10,2) NOT NULL DEFAULT 0.1,
        open_price DECIMAL(10,5) NOT NULL DEFAULT 0,
        current_price DECIMAL(10,5) NOT NULL DEFAULT 0,
        stop_loss DECIMAL(10,5) DEFAULT 0,
        take_profit DECIMAL(10,5) DEFAULT 0,
        profit DECIMAL(10,2) DEFAULT 0,
        open_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_signal_id (signal_id),
        INDEX idx_ticket (ticket),
        INDEX idx_symbol (symbol),
        INDEX idx_updated_at (updated_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `;
    
    await connection.execute(createMT5PositionsTable);
    console.log('✅ MT5持仓表创建成功');
    
    // 创建MT5历史订单表
    console.log('\n📋 创建MT5历史订单表...');
    const createMT5HistoryTable = `
      CREATE TABLE IF NOT EXISTS mt5_history_orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        signal_id VARCHAR(100) NOT NULL,
        ticket VARCHAR(50) NOT NULL,
        symbol VARCHAR(20) NOT NULL,
        type ENUM('BUY', 'SELL') NOT NULL,
        volume DECIMAL(10,2) NOT NULL DEFAULT 0.1,
        open_price DECIMAL(10,5) NOT NULL DEFAULT 0,
        close_price DECIMAL(10,5) NOT NULL DEFAULT 0,
        stop_loss DECIMAL(10,5) DEFAULT 0,
        take_profit DECIMAL(10,5) DEFAULT 0,
        profit DECIMAL(10,2) DEFAULT 0,
        open_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        close_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_signal_id (signal_id),
        INDEX idx_ticket (ticket),
        INDEX idx_symbol (symbol),
        INDEX idx_close_time (close_time)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `;
    
    await connection.execute(createMT5HistoryTable);
    console.log('✅ MT5历史订单表创建成功');
    
    // 创建MT5挂单表
    console.log('\n⏳ 创建MT5挂单表...');
    const createMT5OrdersTable = `
      CREATE TABLE IF NOT EXISTS mt5_pending_orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        signal_id VARCHAR(100) NOT NULL,
        ticket VARCHAR(50) NOT NULL,
        symbol VARCHAR(20) NOT NULL,
        type ENUM('BUY_LIMIT', 'SELL_LIMIT', 'BUY_STOP', 'SELL_STOP') NOT NULL,
        volume DECIMAL(10,2) NOT NULL DEFAULT 0.1,
        price DECIMAL(10,5) NOT NULL DEFAULT 0,
        stop_loss DECIMAL(10,5) DEFAULT 0,
        take_profit DECIMAL(10,5) DEFAULT 0,
        comment TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_signal_id (signal_id),
        INDEX idx_ticket (ticket),
        INDEX idx_symbol (symbol),
        INDEX idx_created_at (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `;
    
    await connection.execute(createMT5OrdersTable);
    console.log('✅ MT5挂单表创建成功');
    
    // 检查表是否创建成功
    console.log('\n🔍 检查表创建结果...');
    const [tables] = await connection.execute(`
      SELECT TABLE_NAME 
      FROM information_schema.TABLES 
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME LIKE 'mt5_%'
    `, [dbConfig.database]);
    
    console.log('📋 已创建的MT5相关表:');
    tables.forEach(table => {
      console.log(`  ✅ ${table.TABLE_NAME}`);
    });
    
    // 插入一些测试数据
    console.log('\n🧪 插入测试数据...');
    const testSignalId = 'test_signal_' + Date.now();
    const testData = JSON.stringify({
      positions: [
        {
          ticket: '123456',
          symbol: 'EURUSD',
          type: 'BUY',
          volume: 0.1,
          price: 1.0850,
          currentPrice: 1.0865,
          profit: 15.0
        }
      ],
      timestamp: Date.now()
    });
    
    await connection.execute(`
      INSERT INTO mt5_signals (signal_id, data, timestamp) 
      VALUES (?, ?, ?)
    `, [testSignalId, testData, Date.now()]);
    
    console.log('✅ 测试数据插入成功');
    
    console.log('\n🎉 所有MT5数据表创建完成！');
    console.log('\n📝 下一步操作:');
    console.log('1. 重启您的后端服务');
    console.log('2. 测试MT5 API接口');
    console.log('3. 连接MT5 EA到服务器');
    
  } catch (error) {
    console.error('❌ 创建数据表失败:', error.message);
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.log('\n💡 请检查数据库密码配置');
    } else if (error.code === 'ER_BAD_DB_ERROR') {
      console.log('\n💡 请检查数据库名称是否正确');
    }
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n🔌 数据库连接已关闭');
    }
  }
}

// 运行脚本
createMT5Tables().catch(console.error);
