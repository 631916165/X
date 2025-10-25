const axios = require('axios');

// 配置您的公网服务器地址
const SERVER_URL = 'http://47.104.142.214:3000'; // 修复URL格式

async function remoteDebugMT5() {
  try {
    console.log('🔍 开始远程调试MT5数据...\n');
    console.log(`📡 服务器地址: ${SERVER_URL}\n`);
    
    // 1. 测试服务器连接
    console.log('1. 测试服务器连接...');
    try {
      const healthResponse = await axios.get(`${SERVER_URL}/api/health`);
      console.log('✅ 服务器连接正常');
      console.log('📊 服务器状态:', healthResponse.data);
    } catch (error) {
      console.error('❌ 服务器连接失败:', error.message);
      return;
    }
    
    // 2. 测试MT5持仓数据API
    console.log('\n2. 测试MT5持仓数据API...');
    try {
      const positionsResponse = await axios.get(`${SERVER_URL}/api/mt5/positions`);
      console.log('✅ 持仓数据API正常');
      console.log('📊 完整响应:', JSON.stringify(positionsResponse.data, null, 2));
      
      if (positionsResponse.data.success && positionsResponse.data.data) {
        console.log(`📊 返回 ${positionsResponse.data.data.length} 条持仓记录`);
        
        if (positionsResponse.data.data.length > 0) {
          console.log('\n📋 持仓数据示例:');
          positionsResponse.data.data.slice(0, 3).forEach((pos, index) => {
            console.log(`${index + 1}. 账户: ${pos.account}, 品种: ${pos.currency}, 类型: ${pos.type}, 手数: ${pos.lots}`);
          });
        } else {
          console.log('⚠️  没有持仓数据');
        }
      } else {
        console.log('⚠️  持仓数据格式异常');
      }
    } catch (error) {
      console.error('❌ 持仓数据API失败:', error.response?.data?.message || error.message);
    }
    
    // 3. 测试MT5历史订单API
    console.log('\n3. 测试MT5历史订单API...');
    try {
      const historyResponse = await axios.get(`${SERVER_URL}/api/mt5/history`);
      console.log('✅ 历史订单API正常');
      console.log('📊 完整响应:', JSON.stringify(historyResponse.data, null, 2));
      
      if (historyResponse.data.success && historyResponse.data.data) {
        console.log(`📊 返回 ${historyResponse.data.data.length} 条历史订单`);
      } else {
        console.log('⚠️  历史订单数据格式异常');
      }
    } catch (error) {
      console.error('❌ 历史订单API失败:', error.response?.data?.message || error.message);
    }
    
    // 4. 测试MT5信号上传API
    console.log('\n4. 测试MT5信号上传API...');
    try {
      const testSignal = {
        signal_id: 'test_' + Date.now(),
        data: JSON.stringify({
          positions: [
            {
              account: '123456',
              currency: 'EURUSD',
              type: 'BUY',
              lots: 0.1,
              open_price: 1.0850,
              current_price: 1.0855,
              profit: 5.0
            }
          ],
          timestamp: Date.now()
        }),
        timestamp: Date.now()
      };
      
      const uploadResponse = await axios.post(`${SERVER_URL}/api/mt5/`, testSignal);
      console.log('✅ 信号上传API正常');
      console.log('📊 上传结果:', uploadResponse.data);
    } catch (error) {
      console.error('❌ 信号上传API失败:', error.response?.data?.message || error.message);
    }
    
    console.log('\n✅ 远程调试完成');
    
  } catch (error) {
    console.error('❌ 远程调试过程中发生错误:', error.message);
  }
}

// 使用说明
console.log('🚀 远程MT5调试工具');
console.log('📝 使用说明:');
console.log('1. 请将 SERVER_URL 替换为您的实际公网服务器地址');
console.log('2. 确保公网服务器上的项目正在运行');
console.log('3. 确保防火墙允许3000端口访问');
console.log('4. 运行: node remote_debug_mt5.js\n');

remoteDebugMT5();
