const MT5Signal = require('../models/MT5Signal');

class MT5Controller {
  // 处理信号上传（喊单EA）
  static async uploadSignal(req, res) {
    try {
      const { signal_id, data, timestamp } = req.body;
      
      // 验证必需参数
      if (!signal_id || !data) {
        return res.status(400).json({ error: 'Missing parameters' });
      }
      
      // 验证信号ID格式
      if (!MT5Signal.validateSignalId(signal_id)) {
        return res.status(400).json({ error: 'Invalid signal_id' });
      }
      
      // 清理输入
      const cleanSignalId = MT5Signal.cleanInput(signal_id);
      const signalTimestamp = timestamp ? parseInt(timestamp) : Math.floor(Date.now() / 1000);
      
      // 保存信号数据
      const result = await MT5Signal.uploadSignal(cleanSignalId, data, signalTimestamp);
      
      res.json(result);
    } catch (error) {
      console.error('上传信号错误:', error.message);
      res.status(500).json({ error: 'Failed to save signal' });
    }
  }

  // 处理信号下载（跟单EA）
  static async downloadSignal(req, res) {
    try {
      const { signal_id } = req.query;
      
      // 验证必需参数
      if (!signal_id) {
        return res.status(400).json({ error: 'Missing signal_id' });
      }
      
      // 验证信号ID格式
      if (!MT5Signal.validateSignalId(signal_id)) {
        return res.status(400).json({ error: 'Invalid signal_id' });
      }
      
      // 清理输入
      const cleanSignalId = MT5Signal.cleanInput(signal_id);
      
      // 获取信号数据
      const data = await MT5Signal.downloadSignal(cleanSignalId);
      
      // 返回原始数据（不解密）
      res.set('Content-Type', 'text/plain');
      res.send(data);
    } catch (error) {
      console.error('下载信号错误:', error.message);
      res.send(''); // 返回空数据
    }
  }

  // 获取所有活跃信号（网页展示）
  static async getActiveSignals(req, res) {
    try {
      const signals = await MT5Signal.getActiveSignals();
      res.json({
        success: true,
        data: signals,
        count: signals.length
      });
    } catch (error) {
      console.error('获取活跃信号错误:', error.message);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to get active signals' 
      });
    }
  }

  // 获取信号统计信息
  static async getSignalStats(req, res) {
    try {
      const stats = await MT5Signal.getSignalStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('获取信号统计错误:', error.message);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to get signal stats' 
      });
    }
  }

  // 清理过期数据
  static async cleanupExpiredData(req, res) {
    try {
      const deletedCount = await MT5Signal.cleanupExpiredData();
      res.json({
        success: true,
        message: `Cleaned up ${deletedCount} expired signals`,
        deleted_count: deletedCount
      });
    } catch (error) {
      console.error('清理过期数据错误:', error.message);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to cleanup expired data' 
      });
    }
  }

  // 获取持仓数据
  static async getPositions(req, res) {
    try {
      const positions = await MT5Signal.getPositions();
      res.json({
        success: true,
        data: positions,
        count: positions.length
      });
    } catch (error) {
      console.error('获取持仓数据错误:', error.message);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to get positions' 
      });
    }
  }

  // 获取历史订单数据
  static async getHistoryOrders(req, res) {
    try {
      const historyOrders = await MT5Signal.getHistoryOrders();
      res.json({
        success: true,
        data: historyOrders,
        count: historyOrders.length
      });
    } catch (error) {
      console.error('获取历史订单错误:', error.message);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to get history orders' 
      });
    }
  }

  // 检查是否是API请求（兼容MT5 EA）
  static isApiRequest(req) {
    const userAgent = req.get('User-Agent') || '';
    const hasApiParams = req.body.signal_id || req.query.signal_id || req.query.action;
    const isMT5Request = userAgent.includes('MetaTrader');
    
    return hasApiParams || isMT5Request;
  }

  // 处理浏览器直接访问（显示999）
  static handleBrowserAccess(req, res) {
    res.send('999');
  }
}

module.exports = MT5Controller;
