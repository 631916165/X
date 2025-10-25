# 公网访问配置说明

## 环境变量配置

创建 `.env` 文件在 backend 目录下，包含以下配置：

```env
# 数据库配置
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=123456
DB_NAME=prop_firm_system

# 服务器配置
PORT=3000
HOST=0.0.0.0
NODE_ENV=production

# JWT配置
JWT_SECRET=your_jwt_secret_key_here

# CORS配置 - 生产环境请设置具体的域名
# ALLOWED_ORIGINS=http://localhost:5173,https://yourdomain.com
ALLOWED_ORIGINS=*
```

## 启动命令

### 开发环境
```bash
cd backend
npm run dev
```

### 生产环境
```bash
cd backend
npm start
```

## 防火墙配置

确保防火墙允许以下端口：
- 3000 (后端API)
- 5173 (前端开发服务器，仅开发时)
- 80 (HTTP，如使用Nginx)
- 443 (HTTPS，如使用SSL)

## 公网访问测试

1. 启动后端服务器
2. 访问: `http://您的公网IP:3000/api/health`
3. 应该看到API健康检查响应

## 安全建议

1. 生产环境请设置具体的 ALLOWED_ORIGINS
2. 使用强密码的JWT_SECRET
3. 配置防火墙限制访问
4. 考虑使用HTTPS
