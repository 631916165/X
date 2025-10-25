@echo off
echo ========================================
echo    Prop Firm 管理系统启动脚本
echo ========================================
echo.

echo 正在检查Node.js环境...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo 错误: 未找到Node.js，请先安装Node.js
    pause
    exit /b 1
)

echo 正在检查cnpm环境...
cnpm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo 警告: 未找到cnpm，将使用npm
    echo 建议安装cnpm以加速依赖下载: npm install -g cnpm --registry=https://registry.npmmirror.com
    set USE_NPM=1
) else (
    set USE_NPM=0
)

echo 正在检查MySQL环境...
mysql --version >nul 2>&1
if %errorlevel% neq 0 (
    echo 警告: 未找到MySQL，请确保MySQL服务正在运行
)

echo.
echo 注意: 如果是首次运行，请确保数据库已初始化
echo 如需手动初始化数据库，请运行: init-database.bat
echo.

echo.
echo 正在安装依赖...
if %USE_NPM%==1 (
    call npm run install-all
) else (
    call cnpm run install-all
)

echo.
echo 正在启动开发服务器...
echo 前端地址: http://localhost:5173
echo 后端地址: http://localhost:3000
echo.
echo 默认账户:
echo   管理员: admin / admin123
echo   普通用户: user / user123
echo.

if %USE_NPM%==1 (
    call npm run dev
) else (
    call cnpm run dev
)
