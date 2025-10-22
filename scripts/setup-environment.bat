@echo off
REM 小说到动画工作流环境自动化配置脚本 (Windows版本)
REM 支持 Windows 10/11 系统

setlocal enabledelayedexpansion

REM 设置颜色代码
set "RED=[91m"
set "GREEN=[92m"
set "YELLOW=[93m"
set "BLUE=[94m"
set "NC=[0m"

REM 日志函数
:log_info
echo %BLUE%[INFO]%NC% %~1
goto :eof

:log_success
echo %GREEN%[SUCCESS]%NC% %~1
goto :eof

:log_warning
echo %YELLOW%[WARNING]%NC% %~1
goto :eof

:log_error
echo %RED%[ERROR]%NC% %~1
goto :eof

REM 检查系统要求
:check_system_requirements
call :log_info "检查系统要求..."

REM 检查操作系统
for /f "tokens=4-5 delims=. " %%i in ('ver') do set VERSION=%%i.%%j
if "%version%" == "10.0" (
    set "OS=Windows 10/11"
) else (
    call :log_error "不支持的 Windows 版本: %VERSION%"
    exit /b 1
)

call :log_success "检测到操作系统: %OS%"

REM 检查 Node.js
node --version >nul 2>&1
if errorlevel 1 (
    call :log_error "Node.js 未安装。请从 https://nodejs.org 下载安装 Node.js 18 或更高版本。"
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node -v') do set NODE_VERSION=%%i
call :log_success "Node.js 版本: %NODE_VERSION%"

REM 检查 npm
npm --version >nul 2>&1
if errorlevel 1 (
    call :log_error "npm 未安装"
    exit /b 1
)

for /f "tokens=*" %%i in ('npm -v') do set NPM_VERSION=%%i
call :log_success "npm 版本: %NPM_VERSION%"

REM 检查 Git
git --version >nul 2>&1
if errorlevel 1 (
    call :log_warning "Git 未安装，某些功能可能无法使用"
) else (
    for /f "tokens=*" %%i in ('git --version') do set GIT_VERSION=%%i
    call :log_success "Git 版本: %GIT_VERSION%"
)

goto :eof

REM 安装 Node.js 依赖
:install_dependencies
call :log_info "安装项目依赖..."

REM 清理可能的缓存问题
call npm cache clean --force

REM 安装依赖
call npm install
if errorlevel 1 (
    call :log_error "依赖安装失败"
    pause
    exit /b 1
)

call :log_success "依赖安装完成"
goto :eof

REM 检查和安装全局工具
:install_global_tools
call :log_info "检查全局工具..."

REM 检查 TypeScript
tsc --version >nul 2>&1
if errorlevel 1 (
    call :log_info "安装 TypeScript 全局..."
    call npm install -g typescript
)

REM 检查 ts-node
ts-node --version >nul 2>&1
if errorlevel 1 (
    call :log_info "安装 ts-node 全局..."
    call npm install -g ts-node
)

call :log_success "全局工具检查完成"
goto :eof

REM 创建必要目录
:create_directories
call :log_info "创建必要目录..."

set "directories=input output logs temp backups"

for %%d in (%directories%) do (
    if not exist "%%d\" (
        mkdir "%%d"
        call :log_success "创建目录: %%d"
    ) else (
        call :log_info "目录已存在: %%d"
    )
)

goto :eof

REM 设置权限
:set_permissions
call :log_info "设置文件权限..."

REM 在 Windows 上，权限设置通常不需要
call :log_success "权限设置完成"
goto :eof

REM 构建项目
:build_project
call :log_info "构建项目..."

call npm run build
if errorlevel 1 (
    call :log_error "项目构建失败"
    pause
    exit /b 1
)

call :log_success "项目构建完成"
goto :eof

REM 运行测试
:run_tests
call :log_info "运行测试..."

call npm test
if errorlevel 1 (
    call :log_warning "部分测试失败，但这可能不影响基本功能"
) else (
    call :log_success "所有测试通过"
)

goto :eof

REM 验证安装
:verify_installation
call :log_info "验证安装..."

REM 检查 CLI 是否可用
call npm run cli -- --help >nul 2>&1
if errorlevel 1 (
    call :log_error "CLI 工具不可用"
    exit /b 1
) else (
    call :log_success "CLI 工具可用"
)

REM 检查配置文件
if exist "config\agents-config.yaml" (
    call :log_success "配置文件存在"
) else (
    call :log_error "配置文件不存在"
    exit /b 1
)

call :log_success "安装验证完成"
goto :eof

REM 显示后续步骤
:show_next_steps
call :log_info "安装完成！后续步骤："
echo.
echo 🚀 快速开始:
echo   npm run cli interactive    # 启动交互式模式
echo   npm run cli example        # 运行示例
echo.
echo 🔧 开发模式:
echo   npm run dev:interactive    # 热重载开发模式
echo   npm run cli:dev           # 开发版 CLI
echo.
echo 🐳 Docker 部署:
echo   docker-compose up -d      # 生产环境
echo   docker-compose -f docker-compose.dev.yml up  # 开发环境
echo.
echo ☁️ 云端部署:
echo   查看 docs\PRODUCTION_DEPLOYMENT.md 了解详情
echo.
echo 📚 更多信息:
echo   type README.md             # 查看主文档
echo   type docs\USER_GUIDE.md    # 查看用户指南
echo.
goto :eof

REM 主函数
:main
echo ========================================
echo 🎬 小说到动画工作流环境配置
echo ========================================
echo.

REM 解析命令行参数
set SKIP_TESTS=false
set DEV_MODE=false

:parse_args
if "%~1"=="" goto :start_install
if "%~1"=="--skip-tests" (
    set SKIP_TESTS=true
    shift
    goto :parse_args
)
if "%~1"=="--dev" (
    set DEV_MODE=true
    shift
    goto :parse_args
)
if "%~1"=="--help" goto :show_help
if "%~1"=="-h" goto :show_help
call :log_error "未知参数: %~1"
pause
exit /b 1

:show_help
echo 用法: %~nx0 [选项]
echo.
echo 选项:
echo   --skip-tests    跳过测试
echo   --dev           开发模式安装
echo   --help, -h      显示此帮助信息
echo.
pause
exit /b 0

:start_install
REM 执行安装步骤
call :check_system_requirements
if errorlevel 1 exit /b 1

call :install_dependencies
if errorlevel 1 exit /b 1

call :install_global_tools
if errorlevel 1 exit /b 1

call :create_directories
if errorlevel 1 exit /b 1

call :set_permissions
if errorlevel 1 exit /b 1

call :build_project
if errorlevel 1 exit /b 1

if "%SKIP_TESTS%"=="false" (
    call :run_tests
)

call :verify_installation
if errorlevel 1 exit /b 1

call :show_next_steps

call :log_success "环境配置完成！"
echo.
echo 按任意键退出...
pause >nul
goto :eof

REM 调用主函数
call :main %*