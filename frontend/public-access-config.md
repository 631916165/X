# 前端公网访问配置

## 环境变量配置

创建 `.env` 文件在 frontend 目录下，包含以下配置：

### 开发环境 (.env.development)
```env
# API服务器地址
VITE_API_BASE_URL=/api
VITE_API_TARGET=http://localhost:3000
```

### 生产环境 (.env.production)
```env
# API服务器地址 - 替换为您的实际公网IP或域名
VITE_API_BASE_URL=http://您的公网IP:3000/api
```

## 启动命令

### 开发环境
```bash
cd frontend
npm run dev
```

### 生产环境构建
```bash
cd frontend
npm run build
```

## 公网访问方式

### 方式1：开发服务器（测试用）
```bash
cd frontend
npm run dev
```
访问: `http://您的公网IP:5173`

### 方式2：生产构建 + 静态服务器
```bash
cd frontend
npm run build
# 使用 nginx 或其他静态服务器托管 dist 目录
```

## 注意事项

1. 确保后端服务器已启动并配置为公网访问
2. 防火墙需要开放相应端口
3. 生产环境建议使用HTTPS
4. 考虑使用CDN加速静态资源
