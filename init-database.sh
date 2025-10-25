#!/bin/bash

echo "========================================"
echo "    数据库初始化脚本"
echo "========================================"
echo

echo "正在检查Node.js环境..."
if ! command -v node &> /dev/null; then
    echo "错误: 未找到Node.js，请先安装Node.js"
    exit 1
fi

echo "正在检查MySQL环境..."
if ! command -v mysql &> /dev/null; then
    echo "警告: 未找到MySQL，请确保MySQL服务正在运行"
fi

echo
echo "正在初始化数据库..."
echo "请确保MySQL服务正在运行，并且数据库配置正确。"
echo

if [ $USE_NPM -eq 1 ]; then
    npm run init-db
else
    cnpm run init-db
fi

echo
echo "数据库初始化完成！"
echo "现在可以启动应用程序了。"
echo
