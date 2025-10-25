@echo off
echo ========================================
echo    数据库初始化脚本
echo ========================================
echo.

echo 正在检查Node.js环境...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo 错误: 未找到Node.js，请先安装Node.js
    pause
    exit /b 1
)

echo 正在检查MySQL环境...
mysql --version >nul 2>&1
if %errorlevel% neq 0 (
    echo 警告: 未找到MySQL，请确保MySQL服务正在运行
)

echo.
echo 正在初始化数据库...
echo 请确保MySQL服务正在运行，并且数据库配置正确。
echo.

if %USE_NPM%==1 (
    call npm run init-db
) else (
    call cnpm run init-db
)

echo.
echo 数据库初始化完成！
echo 现在可以启动应用程序了。
echo.
pause
