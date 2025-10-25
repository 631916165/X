const MT5Signal = require('../models/MT5Signal');

class CleanupService {
  constructor() {
    this.cleanupInterval = null;
    this.isRunning = false;
  }

  // 启动自动清理服务
  start() {
    if (this.isRunning) {
      console.log('🧹 清理服务已在运行中');
      return;
    }

    // 每5分钟执行一次清理
    this.cleanupInterval = setInterval(async () => {
      try {
        await this.performCleanup();
      } catch (error) {
        console.error('❌ 自动清理失败:', error.message);
      }
    }, 5 * 60 * 1000); // 5分钟

    this.isRunning = true;
    console.log('🧹 自动清理服务已启动，每5分钟执行一次');
  }

  // 停止自动清理服务
  stop() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
    this.isRunning = false;
    console.log('🧹 自动清理服务已停止');
  }

  // 执行清理操作
  async performCleanup() {
    try {
      const deletedCount = await MT5Signal.cleanupExpiredData();
      if (deletedCount > 0) {
        console.log(`🧹 自动清理完成，删除了 ${deletedCount} 条过期信号数据`);
      }
    } catch (error) {
      console.error('❌ 清理操作失败:', error.message);
    }
  }

  // 手动执行清理
  async manualCleanup() {
    try {
      console.log('🧹 开始手动清理过期数据...');
      const deletedCount = await MT5Signal.cleanupExpiredData();
      console.log(`✅ 手动清理完成，删除了 ${deletedCount} 条过期数据`);
      return deletedCount;
    } catch (error) {
      console.error('❌ 手动清理失败:', error.message);
      throw error;
    }
  }

  // 获取清理服务状态
  getStatus() {
    return {
      isRunning: this.isRunning,
      nextCleanup: this.isRunning ? '每5分钟执行一次' : '未启动'
    };
  }
}

// 创建全局清理服务实例
const cleanupService = new CleanupService();

module.exports = cleanupService;
