#!/bin/bash

# 小说到动画工作流环境自动化配置脚本
# 支持 Linux/macOS 系统

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 日志函数
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 检查系统要求
check_system_requirements() {
    log_info "检查系统要求..."
    
    # 检查操作系统
    if [[ "$OSTYPE" == "linux-gnu"* ]]; then
        OS="Linux"
    elif [[ "$OSTYPE" == "darwin"* ]]; then
        OS="macOS"
    else
        log_error "不支持的操作系统: $OSTYPE"
        exit 1
    fi
    
    log_success "检测到操作系统: $OS"
    
    # 检查 Node.js
    if ! command -v node &> /dev/null; then
        log_error "Node.js 未安装。请安装 Node.js 18 或更高版本。"
        exit 1
    fi
    
    NODE_VERSION=$(node -v | cut -d'v' -f2)
    REQUIRED_NODE_VERSION="18.0.0"
    
    if ! node -e "process.exit(require('semver').gte('$NODE_VERSION', '$REQUIRED_NODE_VERSION') ? 0 : 1)" 2>/dev/null; then
        log_error "Node.js 版本过低。当前版本: $NODE_VERSION，要求版本: >= $REQUIRED_NODE_VERSION"
        exit 1
    fi
    
    log_success "Node.js 版本检查通过: $NODE_VERSION"
    
    # 检查 npm
    if ! command -v npm &> /dev/null; then
        log_error "npm 未安装"
        exit 1
    fi
    
    NPM_VERSION=$(npm -v)
    log_success "npm 版本: $NPM_VERSION"
    
    # 检查 Git
    if ! command -v git &> /dev/null; then
        log_warning "Git 未安装，某些功能可能无法使用"
    else
        GIT_VERSION=$(git --version)
        log_success "Git 版本: $GIT_VERSION"
    fi
}

# 安装 Node.js 依赖
install_dependencies() {
    log_info "安装项目依赖..."
    
    # 清理可能的缓存问题
    npm cache clean --force
    
    # 安装依赖
    if npm install; then
        log_success "依赖安装完成"
    else
        log_error "依赖安装失败"
        exit 1
    fi
}

# 检查和安装全局工具
install_global_tools() {
    log_info "检查全局工具..."
    
    # 检查 TypeScript
    if ! command -v tsc &> /dev/null; then
        log_info "安装 TypeScript 全局..."
        npm install -g typescript
    fi
    
    # 检查 ts-node
    if ! command -v ts-node &> /dev/null; then
        log_info "安装 ts-node 全局..."
        npm install -g ts-node
    fi
    
    log_success "全局工具检查完成"
}

# 创建必要目录
create_directories() {
    log_info "创建必要目录..."
    
    directories=("input" "output" "logs" "temp" "backups")
    
    for dir in "${directories[@]}"; do
        if [ ! -d "$dir" ]; then
            mkdir -p "$dir"
            log_success "创建目录: $dir"
        else
            log_info "目录已存在: $dir"
        fi
    done
}

# 设置权限
set_permissions() {
    log_info "设置文件权限..."
    
    # 设置脚本可执行权限
    chmod +x scripts/*.sh 2>/dev/null || true
    
    # 设置日志目录权限
    chmod -R 755 logs/ 2>/dev/null || true
    
    log_success "权限设置完成"
}

# 构建项目
build_project() {
    log_info "构建项目..."
    
    if npm run build; then
        log_success "项目构建完成"
    else
        log_error "项目构建失败"
        exit 1
    fi
}

# 运行测试
run_tests() {
    log_info "运行测试..."
    
    if npm test; then
        log_success "所有测试通过"
    else
        log_warning "部分测试失败，但这可能不影响基本功能"
    fi
}

# 验证安装
verify_installation() {
    log_info "验证安装..."
    
    # 检查 CLI 是否可用
    if npm run cli -- --help > /dev/null 2>&1; then
        log_success "CLI 工具可用"
    else
        log_error "CLI 工具不可用"
        return 1
    fi
    
    # 检查配置文件
    if [ -f "config/agents-config.yaml" ]; then
        log_success "配置文件存在"
    else
        log_error "配置文件不存在"
        return 1
    fi
    
    log_success "安装验证完成"
}

# 显示后续步骤
show_next_steps() {
    log_info "安装完成！后续步骤："
    echo ""
    echo "🚀 快速开始:"
    echo "  npm run cli interactive    # 启动交互式模式"
    echo "  npm run cli example        # 运行示例"
    echo ""
    echo "🔧 开发模式:"
    echo "  npm run dev:interactive    # 热重载开发模式"
    echo "  npm run cli:dev           # 开发版 CLI"
    echo ""
    echo "🐳 Docker 部署:"
    echo "  docker-compose up -d      # 生产环境"
    echo "  docker-compose -f docker-compose.dev.yml up  # 开发环境"
    echo ""
    echo "☁️ 云端部署:"
    echo "  查看 docs/PRODUCTION_DEPLOYMENT.md 了解详情"
    echo ""
    echo "📚 更多信息:"
    echo "  cat README.md             # 查看主文档"
    echo "  cat docs/USER_GUIDE.md    # 查看用户指南"
    echo ""
}

# 主函数
main() {
    echo "========================================"
    echo "🎬 小说到动画工作流环境配置"
    echo "========================================"
    echo ""
    
    # 解析命令行参数
    SKIP_TESTS=false
    DEV_MODE=false
    
    while [[ $# -gt 0 ]]; do
        case $1 in
            --skip-tests)
                SKIP_TESTS=true
                shift
                ;;
            --dev)
                DEV_MODE=true
                shift
                ;;
            --help|-h)
                echo "用法: $0 [选项]"
                echo ""
                echo "选项:"
                echo "  --skip-tests    跳过测试"
                echo "  --dev           开发模式安装"
                echo "  --help, -h      显示此帮助信息"
                echo ""
                exit 0
                ;;
            *)
                log_error "未知参数: $1"
                exit 1
                ;;
        esac
    done
    
    # 执行安装步骤
    check_system_requirements
    install_dependencies
    install_global_tools
    create_directories
    set_permissions
    build_project
    
    if [ "$SKIP_TESTS" = false ]; then
        run_tests
    fi
    
    verify_installation
    show_next_steps
    
    log_success "环境配置完成！"
}

# 错误处理
trap 'log_error "安装过程中发生错误，请检查上面的错误信息"; exit 1' ERR

# 运行主函数
main "$@"