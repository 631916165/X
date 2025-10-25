#!/bin/bash

echo "========================================"
echo "    安装 CNPM 包管理器"
echo "========================================"
echo

echo "正在安装 cnpm..."
npm install -g cnpm --registry=https://registry.npmmirror.com

echo
echo "验证安装..."
cnpm --version

echo
echo "CNPM 安装完成！"
echo "现在可以使用 cnpm 命令来加速依赖安装。"
echo
