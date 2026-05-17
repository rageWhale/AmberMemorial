@echo off
title Node.js Server + Auto-Browser
color 0B

echo ==========================================
echo       正在启动服务并准备打开浏览器...
echo ==========================================
chcp 65001

:: 1. 进入 server 文件夹
cd /d "%~dp0server"

:: 2. 检查依赖 (可选，为了稳健)
if not exist node_modules (
    echo [INFO] 正在安装依赖...
    call npm install
)

:: 3. 核心技巧：开启一个后台倒计时，2秒后自动打开网页
:: /b 表示在后台运行，不阻塞下面的 node 命令
start /b "" cmd /c "timeout /t 3 >nul && start http://localhost:3000/web/pages/index/index.html"

:: 4. 启动 Node 服务
echo [INFO] 服务启动中，请稍候...
nodemon app.js

echo.
echo [WARN] 服务已停止。
pause