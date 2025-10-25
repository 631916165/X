# MT5跟单中转API文档

## 概述

MT5跟单中转系统用于加密传输交易信号，保护隐私。系统支持喊单EA上传信号和跟单EA下载信号，同时提供网页端实时监控功能。

## API端点

### 基础URL
```
http://your-server:3000/api/mt5
```

## 核心功能

### 1. 信号上传（喊单EA）

**请求方式：** `POST /api/mt5`

**请求头：**
```
Content-Type: application/json
User-Agent: MetaTrader/5.0 (或其他包含MetaTrader的标识)
```

**请求参数：**
```json
{
  "signal_id": "SIGNAL_001",
  "data": "encrypted_trading_signal_data",
  "timestamp": 1640995200
}
```

**参数说明：**
- `signal_id`: 信号ID，只能包含字母、数字、下划线和连字符
- `data`: 加密的交易信号数据
- `timestamp`: 时间戳（可选，默认为当前时间）

**响应示例：**
```json
{
  "status": "success",
  "message": "Signal uploaded",
  "signal_id": "SIGNAL_001"
}
```

### 2. 信号下载（跟单EA）

**请求方式：** `GET /api/mt5`

**请求参数：**
- `signal_id`: 信号ID

**请求头：**
```
User-Agent: MetaTrader/5.0 (或其他包含MetaTrader的标识)
```

**响应：**
- 成功：返回原始加密数据（纯文本）
- 失败或无数据：返回空字符串

### 3. 获取活跃信号（网页展示）

**请求方式：** `GET /api/mt5/active`

**请求头：**
```
Authorization: Bearer <token>
```

**响应示例：**
```json
{
  "success": true,
  "data": [
    {
      "signal_id": "SIGNAL_001",
      "data": "encrypted_data",
      "timestamp": 1640995200,
      "updated_at": "2023-12-31T12:00:00.000Z",
      "created_at": "2023-12-31T12:00:00.000Z",
      "is_active": true
    }
  ],
  "count": 1
}
```

### 4. 获取统计信息

**请求方式：** `GET /api/mt5/stats`

**请求头：**
```
Authorization: Bearer <token>
```

**响应示例：**
```json
{
  "success": true,
  "data": {
    "total_signals": 100,
    "active_signals": 5,
    "recent_signals": 2
  }
}
```

### 5. 清理过期数据

**请求方式：** `POST /api/mt5/cleanup`

**请求头：**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**响应示例：**
```json
{
  "success": true,
  "message": "Cleaned up 10 expired signals",
  "deleted_count": 10
}
```

## 安全特性

### 1. 请求验证
- 只有来自MT5的请求（通过User-Agent识别）或包含API参数的请求才能访问
- 浏览器直接访问会返回 `999`

### 2. 数据清理
- 信号数据自动在5分钟后过期
- 系统每5分钟自动清理过期数据
- 支持手动清理过期数据

### 3. 输入验证
- 信号ID只能包含字母、数字、下划线和连字符
- 自动清理非法字符

## 前端监控页面

### 功能特性
- 实时显示活跃信号列表
- 信号状态监控（活跃/即将过期/已过期）
- 统计信息展示
- 自动刷新（每5秒）
- 原始数据查看
- 手动清理过期数据

### 访问路径
```
http://your-server:3000/mt5-monitor
```

## 数据库结构

### mt5_signals 表
```sql
CREATE TABLE mt5_signals (
  id INT AUTO_INCREMENT PRIMARY KEY,
  signal_id VARCHAR(100) NOT NULL UNIQUE,
  data TEXT NOT NULL,
  timestamp BIGINT NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_signal_id (signal_id),
  INDEX idx_updated_at (updated_at)
);
```

## 使用示例

### MT5 EA代码示例

#### 喊单EA（上传信号）
```mql5
// 上传交易信号
void UploadSignal(string signalId, string encryptedData) {
    string url = "http://your-server:3000/api/mt5";
    string headers = "Content-Type: application/json\r\n";
    headers += "User-Agent: MetaTrader/5.0\r\n";
    
    string postData = StringFormat(
        "{\"signal_id\":\"%s\",\"data\":\"%s\",\"timestamp\":%d}",
        signalId, encryptedData, (int)TimeCurrent()
    );
    
    char data[];
    string result;
    StringToCharArray(postData, data, 0, StringLen(postData));
    
    int res = WebRequest("POST", url, headers, 5000, data, result);
    if(res == 200) {
        Print("信号上传成功: ", result);
    } else {
        Print("信号上传失败: ", res);
    }
}
```

#### 跟单EA（下载信号）
```mql5
// 下载交易信号
string DownloadSignal(string signalId) {
    string url = "http://your-server:3000/api/mt5?signal_id=" + signalId;
    string headers = "User-Agent: MetaTrader/5.0\r\n";
    
    string result;
    int res = WebRequest("GET", url, headers, 5000, NULL, result);
    
    if(res == 200) {
        return result;
    } else {
        Print("信号下载失败: ", res);
        return "";
    }
}
```

## 注意事项

1. **网络配置**：确保MT5允许WebRequest访问指定URL
2. **数据加密**：建议在EA中实现数据加密，服务器不解密数据
3. **错误处理**：实现适当的错误处理和重试机制
4. **性能优化**：避免过于频繁的请求，建议间隔至少1秒
5. **数据安全**：定期清理过期数据，避免数据泄露

## 故障排除

### 常见问题

1. **返回999**：检查User-Agent是否包含MetaTrader标识
2. **信号丢失**：检查网络连接和服务器状态
3. **数据过期**：信号数据5分钟后自动过期
4. **权限错误**：确保使用正确的认证token

### 日志查看
服务器启动时会显示相关日志信息，包括：
- 信号上传/下载日志
- 自动清理日志
- 错误信息

## 更新日志

- v1.0.0: 初始版本，支持基本的信号上传/下载功能
- 支持实时监控页面
- 自动清理过期数据
- 完整的API文档
