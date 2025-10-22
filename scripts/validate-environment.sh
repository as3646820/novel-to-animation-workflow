#!/bin/bash

# 环境验证脚本
# 检查所有必需的依赖、配置和服务

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# 计数器
TOTAL_CHECKS=0
PASSED_CHECKS=0
FAILED_CHECKS=0

# 日志函数
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[✓ PASS]${NC} $1"
    ((PASSED_CHECKS++))
}

log_warning() {
    echo -e "${YELLOW}[⚠ WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[✗ FAIL]${NC} $1"
    ((FAILED_CHECKS++))
}

# 开始检查
start_check() {
    ((TOTAL_CHECKS++))
    echo -e "\n${BLUE}检查:${NC} $1"
}

# 检查系统环境
check_system_environment() {
    echo -e "\n${BLUE}========================================${NC}"
    echo -e "${BLUE}系统环境检查${NC}"
    echo -e "${BLUE}========================================${NC}"
    
    start_check "操作系统信息"
    if [[ "$OSTYPE" == "linux-gnu"* ]]; then
        OS_INFO=$(uname -a)
        log_success "操作系统: Linux ($OS_INFO)"
    elif [[ "$OSTYPE" == "darwin"* ]]; then
        OS_INFO=$(uname -a)
        log_success "操作系统: macOS ($OS_INFO)"
    else
        log_error "不支持的操作系统: $OSTYPE"
    fi
    
    start_check "系统架构"
    ARCH=$(uname -m)
    log_success "系统架构: $ARCH"
    
    start_check "可用磁盘空间"
    DISK_SPACE=$(df -h . | awk 'NR==2 {print $4}')
    if [[ ${DISK_SPACE%?} -gt 1 ]]; then
        log_success "可用磁盘空间: $DISK_SPACE"
    else
        log_warning "磁盘空间不足: $DISK_SPACE"
    fi
    
    start_check "可用内存"
    if command -v free &> /dev/null; then
        MEM_AVAILABLE=$(free -h | awk 'NR==2{printf "%.1fGB", $7}')
        log_success "可用内存: $MEM_AVAILABLE"
    elif command -v vm_stat &> /dev/null; then
        log_success "内存检查: macOS 系统"
    else
        log_warning "无法检查内存信息"
    fi
}

# 检查 Node.js 环境
check_nodejs_environment() {
    echo -e "\n${BLUE}========================================${NC}"
    echo -e "${BLUE}Node.js 环境检查${NC}"
    echo -e "${BLUE}========================================${NC}"
    
    start_check "Node.js 安装"
    if command -v node &> /dev/null; then
        NODE_VERSION=$(node -v)
        NODE_MAJOR=$(echo $NODE_VERSION | cut -d'v' -f2 | cut -d'.' -f1)
        if [[ $NODE_MAJOR -ge 18 ]]; then
            log_success "Node.js 版本: $NODE_VERSION"
        else
            log_error "Node.js 版本过低: $NODE_VERSION (需要 >= 18.x)"
        fi
    else
        log_error "Node.js 未安装"
    fi
    
    start_check "npm 安装"
    if command -v npm &> /dev/null; then
        NPM_VERSION=$(npm -v)
        log_success "npm 版本: $NPM_VERSION"
    else
        log_error "npm 未安装"
    fi
    
    start_check "yarn 安装 (可选)"
    if command -v yarn &> /dev/null; then
        YARN_VERSION=$(yarn -v)
        log_success "yarn 版本: $YARN_VERSION"
    else
        log_warning "yarn 未安装 (可选)"
    fi
    
    start_check "全局 TypeScript"
    if command -v tsc &> /dev/null; then
        TSC_VERSION=$(tsc --version)
        log_success "TypeScript: $TSC_VERSION"
    else
        log_warning "TypeScript 未全局安装"
    fi
    
    start_check "全局 ts-node"
    if command -v ts-node &> /dev/null; then
        TS_NODE_VERSION=$(ts-node --version)
        log_success "ts-node: $TS_NODE_VERSION"
    else
        log_warning "ts-node 未全局安装"
    fi
}

# 检查项目依赖
check_project_dependencies() {
    echo -e "\n${BLUE}========================================${NC}"
    echo -e "${BLUE}项目依赖检查${NC}"
    echo -e "${BLUE}========================================${NC}"
    
    start_check "package.json 存在"
    if [[ -f "package.json" ]]; then
        log_success "package.json 存在"
    else
        log_error "package.json 不存在"
        return
    fi
    
    start_check "node_modules 目录"
    if [[ -d "node_modules" ]]; then
        log_success "node_modules 目录存在"
    else
        log_error "node_modules 目录不存在，请运行 npm install"
        return
    fi
    
    start_check "关键依赖包"
    local critical_deps=("typescript" "@types/node" "yaml" "fs-extra" "chalk")
    for dep in "${critical_deps[@]}"; do
        if [[ -d "node_modules/$dep" ]]; then
            log_success "依赖包 $dep 已安装"
        else
            log_error "依赖包 $dep 未安装"
        fi
    done
    
    start_check "开发依赖包"
    local dev_deps=("nodemon" "@types/fs-extra" "@types/yaml" "jest" "@types/jest")
    for dep in "${dev_deps[@]}"; do
        if [[ -d "node_modules/$dep" ]]; then
            log_success "开发依赖 $dep 已安装"
        else
            log_warning "开发依赖 $dep 未安装"
        fi
    done
}

# 检查项目文件结构
check_project_structure() {
    echo -e "\n${BLUE}========================================${NC}"
    echo -e "${BLUE}项目文件结构检查${NC}"
    echo -e "${BLUE}========================================${NC}"
    
    start_check "源代码目录"
    if [[ -d "src" ]]; then
        log_success "src 目录存在"
        
        # 检查关键文件
        local src_files=("index.ts" "cli.ts" "core/workflow-orchestrator.ts")
        for file in "${src_files[@]}"; do
            if [[ -f "src/$file" ]]; then
                log_success "源文件 $file 存在"
            else
                log_error "源文件 $file 不存在"
            fi
        done
        
        # 检查 Agent 目录
        if [[ -d "src/agents" ]]; then
            log_success "agents 目录存在"
            
            local agents=("text-analysis" "content-revision" "dialogue-extraction" "scene-generation" "summary")
            for agent in "${agents[@]}"; do
                if [[ -d "src/agents/$agent" ]]; then
                    log_success "Agent $agent 目录存在"
                else
                    log_error "Agent $agent 目录不存在"
                fi
            done
        else
            log_error "agents 目录不存在"
        fi
    else
        log_error "src 目录不存在"
    fi
    
    start_check "配置文件"
    if [[ -f "config/agents-config.yaml" ]]; then
        log_success "agents-config.yaml 存在"
    else
        log_error "agents-config.yaml 不存在"
    fi
    
    start_check "TypeScript 配置"
    if [[ -f "tsconfig.json" ]]; then
        log_success "tsconfig.json 存在"
    else
        log_error "tsconfig.json 不存在"
    fi
    
    start_check "构建输出"
    if [[ -d "dist" ]]; then
        log_success "dist 目录存在"
        
        if [[ -f "dist/cli.js" ]]; then
            log_success "CLI 构建文件存在"
        else
            log_warning "CLI 构建文件不存在，请运行 npm run build"
        fi
    else
        log_warning "dist 目录不存在，请运行 npm run build"
    fi
}

# 检查工作目录
check_working_directories() {
    echo -e "\n${BLUE}========================================${NC}"
    echo -e "${BLUE}工作目录检查${NC}"
    echo -e "${BLUE}========================================${NC}"
    
    local directories=("input" "output" "logs" "temp" "backups")
    
    for dir in "${directories[@]}"; do
        start_check "目录 $dir"
        if [[ -d "$dir" ]]; then
            log_success "目录 $dir 存在"
            
            # 检查权限
            if [[ -w "$dir" ]]; then
                log_success "目录 $dir 可写"
            else
                log_error "目录 $dir 不可写"
            fi
        else
            log_warning "目录 $dir 不存在"
        fi
    done
}

# 检查 CLI 功能
check_cli_functionality() {
    echo -e "\n${BLUE}========================================${NC}"
    echo -e "${BLUE}CLI 功能检查${NC}"
    echo -e "${BLUE}========================================${NC}"
    
    start_check "CLI 构建"
    if [[ -f "dist/cli.js" ]]; then
        log_success "CLI 文件存在"
        
        start_check "CLI 帮助命令"
        if timeout 10s node dist/cli.js --help > /dev/null 2>&1; then
            log_success "CLI 帮助命令正常"
        else
            log_error "CLI 帮助命令失败"
        fi
        
        start_check "CLI 状态检查"
        if timeout 10s node dist/cli.js status > /dev/null 2>&1; then
            log_success "CLI 状态检查正常"
        else
            log_warning "CLI 状态检查失败"
        fi
    else
        log_error "CLI 文件不存在，请先构建项目"
    fi
}

# 检查 Docker 环境 (可选)
check_docker_environment() {
    echo -e "\n${BLUE}========================================${NC}"
    echo -e "${BLUE}Docker 环境检查 (可选)${NC}"
    echo -e "${BLUE}========================================${NC}"
    
    start_check "Docker 安装"
    if command -v docker &> /dev/null; then
        DOCKER_VERSION=$(docker --version)
        log_success "Docker: $DOCKER_VERSION"
        
        start_check "Docker 服务状态"
        if docker info > /dev/null 2>&1; then
            log_success "Docker 服务正在运行"
        else
            log_error "Docker 服务未运行"
        fi
        
        start_check "Docker Compose"
        if command -v docker-compose &> /dev/null; then
            COMPOSE_VERSION=$(docker-compose --version)
            log_success "Docker Compose: $COMPOSE_VERSION"
        else
            log_warning "Docker Compose 未安装"
        fi
    else
        log_warning "Docker 未安装 (可选)"
    fi
}

# 检查 Git 环境
check_git_environment() {
    echo -e "\n${BLUE}========================================${NC}"
    echo -e "${BLUE}Git 环境检查${NC}"
    echo -e "${BLUE}========================================${NC}"
    
    start_check "Git 安装"
    if command -v git &> /dev/null; then
        GIT_VERSION=$(git --version)
        log_success "Git: $GIT_VERSION"
        
        start_check "Git 仓库初始化"
        if [[ -d ".git" ]]; then
            log_success "Git 仓库已初始化"
            
            start_check "Git 远程仓库"
            if git remote -v | grep -q "origin"; then
                log_success "Git 远程仓库已配置"
            else
                log_warning "Git 远程仓库未配置"
            fi
        else
            log_warning "不是 Git 仓库"
        fi
    else
        log_warning "Git 未安装"
    fi
}

# 生成报告
generate_report() {
    echo -e "\n${BLUE}========================================${NC}"
    echo -e "${BLUE}验证报告${NC}"
    echo -e "${BLUE}========================================${NC}"
    
    echo -e "总检查项: ${BLUE}$TOTAL_CHECKS${NC}"
    echo -e "通过: ${GREEN}$PASSED_CHECKS${NC}"
    echo -e "失败: ${RED}$FAILED_CHECKS${NC}"
    
    if [[ $FAILED_CHECKS -eq 0 ]]; then
        echo -e "\n${GREEN}🎉 所有检查都通过了！环境配置完美。${NC}"
        return 0
    elif [[ $FAILED_CHECKS -le 3 ]]; then
        echo -e "\n${YELLOW}⚠️  有少量问题，建议修复后获得更好的体验。${NC}"
        return 1
    else
        echo -e "\n${RED}❌ 发现较多问题，请按照上述错误信息逐一修复。${NC}"
        return 2
    fi
}

# 主函数
main() {
    echo "========================================"
    echo "🔍 小说到动画工作流环境验证"
    echo "========================================"
    
    check_system_environment
    check_nodejs_environment
    check_project_dependencies
    check_project_structure
    check_working_directories
    check_cli_functionality
    check_docker_environment
    check_git_environment
    
    generate_report
}

# 运行主函数
main "$@"