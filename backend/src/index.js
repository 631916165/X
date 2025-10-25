const express = require('express');
const cors = require('cors');
const { createDatabase, testConnection, initDatabase } = require('./config/database');

// 导入路由
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const propFirmRoutes = require('./routes/propFirmRoutes');
const propAccountRoutes = require('./routes/propAccountRoutes');
const mt5Routes = require('./routes/mt5Routes');

// 导入控制器
const { initDefaultUsers } = require('./controllers/authController');
const PropFirm = require('./models/PropFirm');
const MT5Signal = require('./models/MT5Signal');
const cleanupService = require('./utils/cleanup');

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0'; // 允许外部访问

// 中间件 - 配置CORS以支持公网访问
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 路由
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/prop-firms', propFirmRoutes);
app.use('/api/prop-accounts', propAccountRoutes);
app.use('/api/mt5', mt5Routes);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Prop Firm Management System API is running',
    timestamp: new Date().toISOString()
  });
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false, 
    message: '服务器内部错误',
    error: process.env.NODE_ENV === 'development' ? err.message : '服务器错误'
  });
});

// 404处理
app.use('*', (req, res) => {
  res.status(404).json({ 
    success: false, 
    message: '接口不存在' 
  });
});

// 启动服务器
const startServer = async () => {
  try {
    // 创建数据库（如果不存在）
    await createDatabase();
    
    // 测试数据库连接
    await testConnection();
    
    // 初始化数据库表
    await initDatabase();
    
    // 初始化默认用户
    await initDefaultUsers();
    
    // 初始化示例Prop Firm数据
    await PropFirm.insertSampleData();
    
    // 初始化MT5信号表
    await MT5Signal.createTable();
    
    // 启动自动清理服务
    cleanupService.start();
    
    app.listen(PORT, HOST, () => {
      console.log(`🚀 服务器运行在 ${HOST}:${PORT}`);
      console.log(`📊 API文档: http://${HOST}:${PORT}/api/health`);
      console.log(`🌐 公网访问: http://您的公网IP:${PORT}/api/health`);
      console.log(`📡 MT5跟单API: http://${HOST}:${PORT}/api/mt5`);
    });
  } catch (error) {
    console.error('❌ 服务器启动失败:', error.message);
    process.exit(1);
  }
};

startServer();
