# Prop Firm 管理系统

一个基于Vue3 + MySQL的prop firm管理系统，包含登录界面、prop firm网站介绍、prop firm账号管理和系统用户管理功能。

## 功能特性

- 🔐 用户登录认证
- 🏢 Prop Firm网站介绍管理
- 📊 Prop Firm账号管理
- 👥 系统用户管理
- 📱 响应式设计

## 技术栈

### 后端
- Node.js + Express
- MySQL数据库
- JWT认证
- bcrypt密码加密

### 前端
- Vue 3
- Vue Router
- Pinia状态管理
- Element Plus UI组件库
- Axios HTTP客户端

## 快速开始

### 环境要求
- Node.js 16+ 
- MySQL 5.7+ 或 8.0+
- cnpm (推荐，加速下载) 或 npm

> **注意**: 本项目已配置使用 cnpm 以加速依赖安装。如果未安装 cnpm，请先安装：
> 
> **Windows用户**:
> ```bash
> install-cnpm.bat
> ```
> 
> **Linux/Mac用户**:
> ```bash
> chmod +x install-cnpm.sh
> ./install-cnpm.sh
> ```
> 
> **手动安装**:
> ```bash
> npm install -g cnpm --registry=https://registry.npmmirror.com
> ```
> 
> 详细说明请参考 [CNPM_SETUP.md](./CNPM_SETUP.md)

### 1. 克隆项目
```bash
git clone <repository-url>
cd prop-firm-system
```

### 2. 配置数据库
1. 确保MySQL服务正在运行

2. 初始化数据库（推荐）：
   ```bash
   # Windows
   init-database.bat
   
   # Linux/Mac
   chmod +x init-database.sh
   ./init-database.sh
   ```
   
   或者手动创建数据库：
   ```sql
   CREATE DATABASE prop_firm_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

3. 修改数据库配置（可选，使用默认配置）：
   ```bash
   # 复制环境变量文件
   cp backend/.env.example backend/.env
   
   # 编辑数据库配置
   # DB_HOST=localhost
   # DB_USER=root
   # DB_PASSWORD=123456
   # DB_NAME=prop_firm_system
   ```

4. 或者直接执行数据库初始化脚本：
```bash
mysql -u root -p < database.sql
```

### 3. 安装依赖
```bash
# 安装所有依赖（包括前端和后端）
cnpm run install-all

# 或者分别安装
cnpm install
cd backend && cnpm install
cd ../frontend && cnpm install
```

### 4. 启动开发服务器

#### 方式一：使用启动脚本（推荐）
```bash
# Windows
start.bat

# Linux/Mac
chmod +x start.sh
./start.sh
```

#### 方式二：手动启动
```bash
# 同时启动前端和后端
cnpm run dev

# 或者分别启动
cnpm run server  # 启动后端
cnpm run client  # 启动前端
```

### 5. 访问应用
- 前端: http://localhost:5173
- 后端API: http://localhost:3000
- API健康检查: http://localhost:3000/api/health

## 项目结构

```
prop-firm-system/
├── backend/                 # 后端代码
│   ├── src/
│   │   ├── config/         # 配置文件
│   │   ├── controllers/    # 控制器
│   │   ├── middleware/     # 中间件
│   │   ├── models/         # 数据模型
│   │   ├── routes/         # 路由
│   │   └── index.js        # 入口文件
│   └── package.json
├── frontend/               # 前端代码
│   ├── src/
│   │   ├── components/     # 组件
│   │   ├── views/          # 页面
│   │   ├── router/         # 路由配置
│   │   ├── store/          # 状态管理
│   │   └── main.js         # 入口文件
│   └── package.json
└── package.json
```

## 默认账户

系统启动后会自动创建以下默认账户：

- **管理员**: admin / admin123
- **普通用户**: user / user123

## 功能特性

### 🔐 用户认证系统
- JWT token认证
- 角色权限管理（管理员/普通用户）
- 密码加密存储
- 自动登录状态保持

### 🏢 Prop Firm管理
- Prop Firm公司信息管理
- 详细的交易规则配置
- 杠杆、回撤、利润目标设置
- 新闻交易规则管理
- 出金政策和建议

### 📊 账户管理
- 个人Prop Firm账户管理
- 账户状态跟踪（活跃/暂停/终止/完成）
- 余额和回撤监控
- 利润目标追踪
- 账户历史记录

### 👥 用户管理（管理员功能）
- 用户账户管理
- 角色权限分配
- 用户统计信息
- 批量用户操作

### 📱 响应式设计
- 移动端适配
- 现代化UI界面
- 直观的数据展示
- 便捷的操作流程

## API接口

### 认证接口
- `POST /api/auth/login` - 用户登录
- `POST /api/auth/register` - 用户注册
- `GET /api/auth/me` - 获取当前用户信息
- `POST /api/auth/change-password` - 修改密码

### Prop Firm接口
- `GET /api/prop-firms` - 获取Prop Firm列表
- `GET /api/prop-firms/:id` - 获取Prop Firm详情
- `POST /api/prop-firms` - 创建Prop Firm（管理员）
- `PUT /api/prop-firms/:id` - 更新Prop Firm（管理员）
- `DELETE /api/prop-firms/:id` - 删除Prop Firm（管理员）
- `GET /api/prop-firms/search` - 搜索Prop Firm

### 账户管理接口
- `GET /api/prop-accounts` - 获取账户列表
- `GET /api/prop-accounts/user/:userId` - 获取用户账户
- `POST /api/prop-accounts` - 创建账户
- `PUT /api/prop-accounts/:id` - 更新账户
- `DELETE /api/prop-accounts/:id` - 删除账户

### 用户管理接口（管理员）
- `GET /api/users` - 获取用户列表
- `GET /api/users/:id` - 获取用户详情
- `PUT /api/users/:id` - 更新用户信息
- `DELETE /api/users/:id` - 删除用户

## 开发说明

### 后端开发
```bash
cd backend
cnpm run dev  # 启动开发服务器
```

### 前端开发
```bash
cd frontend
cnpm run dev  # 启动开发服务器
```

### 构建生产版本
```bash
# 构建前端
cd frontend
cnpm run build

# 启动后端生产服务器
cd backend
cnpm start
```

## 部署说明

### 环境变量配置
创建 `backend/.env` 文件：
```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=prop_firm_system
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=production
```

### 生产环境部署
1. 构建前端项目
2. 配置Nginx反向代理
3. 使用PM2管理Node.js进程
4. 配置SSL证书（可选）

## 常见问题

### Q: 数据库连接失败
A: 请检查MySQL服务是否启动，数据库配置是否正确

### Q: 前端页面无法访问
A: 请确保前端开发服务器已启动，端口5173未被占用

### Q: API请求失败
A: 请检查后端服务器是否启动，端口3000是否可访问

### Q: 登录失败
A: 请使用默认账户或检查数据库中的用户数据

## 技术支持

如有问题，请检查：
1. Node.js和MySQL版本是否符合要求
2. 数据库连接配置是否正确
3. 端口是否被占用
4. 防火墙设置是否阻止了端口访问

## 许可证

MIT License
