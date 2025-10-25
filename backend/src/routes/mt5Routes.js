const express = require('express');
const router = express.Router();
const MT5Controller = require('../controllers/mt5Controller');

// MT5跟单中转API路由
// 这些路由需要特殊处理，因为要兼容MT5 EA的请求方式

// 通用MT5 API处理中间件
router.use((req, res, next) => {
  // 设置CORS头
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  // 处理OPTIONS预检请求
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  // 检查是否是API请求
  if (!MT5Controller.isApiRequest(req)) {
    // 浏览器直接访问，显示999
    return MT5Controller.handleBrowserAccess(req, res);
  }
  
  next();
});

// 信号上传（喊单EA）- POST
router.post('/', MT5Controller.uploadSignal);

// 信号下载（跟单EA）- GET
router.get('/', MT5Controller.downloadSignal);

// 网页展示相关路由（需要认证）
router.get('/active', MT5Controller.getActiveSignals);
router.get('/stats', MT5Controller.getSignalStats);
router.get('/positions', MT5Controller.getPositions);
router.get('/history', MT5Controller.getHistoryOrders);
router.post('/cleanup', MT5Controller.cleanupExpiredData);

module.exports = router;
