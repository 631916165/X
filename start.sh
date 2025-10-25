#!/bin/bash

echo "========================================"
echo "   Prop Firm 管理系统启动脚本"
echo "========================================"
echo

echo "正在检查Node.js环境..."
if ! command -v node &> /dev/null; then
    echo "错误: 未找到Node.js，请先安装Node.js"
    exit 1
fi

echo "正在检查cnpm环境..."
if ! command -v cnpm &> /dev/null; then
    echo "警告: 未找到cnpm，将使用npm"
    echo "建议安装cnpm以加速依赖下载: npm install -g cnpm --registry=https://registry.npmmirror.com"
    USE_NPM=1
else
    USE_NPM=0
fi

echo "正在检查MySQL环境..."
if ! command -v mysql &> /dev/null; then
    echo "警告: 未找到MySQL，请确保MySQL服务正在运行"
fi

echo
echo "注意: 如果是首次运行，请确保数据库已初始化"
echo "如需手动初始化数据库，请运行: ./init-database.sh"
echo

echo
echo "正在安装依赖..."
if [ $USE_NPM -eq 1 ]; then
    npm run install-all
else
    cnpm run install-all
fi

echo
echo "正在启动开发服务器..."
echo "前端地址: http://localhost:5173"
echo "后端地址: http://localhost:3000"
echo
echo "默认账户:"
echo "  管理员: admin / admin123"
echo "  普通用户: user / user123"
echo

if [ $USE_NPM -eq 1 ]; then
    npm run dev
else
    cnpm run dev
fi
