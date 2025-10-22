#!/bin/bash

# 备份和恢复脚本
# 用于保护工作流数据和配置

set -e

# 配置
BACKUP_DIR="backups"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_NAME="novel_workflow_backup_${TIMESTAMP}"

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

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

# 创建备份目录
ensure_backup_dir() {
    if [[ ! -d "$BACKUP_DIR" ]]; then
        mkdir -p "$BACKUP_DIR"
        log_success "创建备份目录: $BACKUP_DIR"
    fi
}

# 创建备份
create_backup() {
    local backup_path="$BACKUP_DIR/$BACKUP_NAME"
    
    log_info "开始创建备份: $backup_path"
    
    # 创建临时目录
    mkdir -p "$backup_path"
    
    # 备份配置文件
    log_info "备份配置文件..."
    cp -r config/ "$backup_path/" 2>/dev/null || log_warning "配置目录不存在"
    
    # 备份源代码 (可选)
    if [[ "$INCLUDE_SOURCE" == "true" ]]; then
        log_info "备份源代码..."
        cp -r src/ "$backup_path/"
    fi
    
    # 备份输出数据
    log_info "备份输出数据..."
    cp -r output/ "$backup_path/" 2>/dev/null || log_warning "输出目录不存在"
    
    # 备份输入数据
    log_info "备份输入数据..."
    cp -r input/ "$backup_path/" 2>/dev/null || log_warning "输入目录不存在"
    
    # 备份日志
    log_info "备份日志文件..."
    cp -r logs/ "$backup_path/" 2>/dev/null || log_warning "日志目录不存在"
    
    # 备份包配置
    log_info "备份包配置..."
    cp package*.json "$backup_path/" 2>/dev/null || log_warning "包配置文件不存在"
    
    # 备份环境配置
    if [[ -f ".env" ]]; then
        log_info "备份环境配置..."
        cp .env "$backup_path/"
    fi
    
    # 创建备份清单
    log_info "创建备份清单..."
    cd "$backup_path"
    find . -type f -exec sha256sum {} \; > checksums.txt
    cd - > /dev/null
    
    # 创建备份信息文件
    cat > "$backup_path/backup_info.txt" << EOF
备份信息
========
备份名称: $BACKUP_NAME
创建时间: $(date)
创建者: $(whoami)
主机名: $(hostname)
操作系统: $(uname -a)
Node.js版本: $(node --version 2>/dev/null || echo "未安装")
npm版本: $(npm --version 2>/dev/null || echo "未安装")

备份内容:
$(du -sh "$backup_path"/* 2>/dev/null || echo "无法计算大小")

校验和文件: checksums.txt
EOF
    
    # 压缩备份
    log_info "压缩备份..."
    tar -czf "${backup_path}.tar.gz" -C "$BACKUP_DIR" "$(basename "$backup_path")"
    
    # 清理临时目录
    rm -rf "$backup_path"
    
    log_success "备份完成: ${backup_path}.tar.gz"
    
    # 显示备份信息
    local backup_size=$(du -sh "${backup_path}.tar.gz" | cut -f1)
    log_info "备份大小: $backup_size"
}

# 列出备份
list_backups() {
    log_info "可用备份列表:"
    
    if [[ ! -d "$BACKUP_DIR" ]] || [[ -z "$(ls -A "$BACKUP_DIR" 2>/dev/null)" ]]; then
        log_warning "没有找到备份文件"
        return
    fi
    
    echo ""
    printf "%-30s %-15s %-20s\n" "备份名称" "大小" "创建时间"
    printf "%-30s %-15s %-20s\n" "------------------------------" "---------------" "--------------------"
    
    for backup in "$BACKUP_DIR"/*.tar.gz; do
        if [[ -f "$backup" ]]; then
            local basename=$(basename "$backup" .tar.gz)
            local size=$(du -sh "$backup" | cut -f1)
            local date=$(stat -c %y "$backup" 2>/dev/null | cut -d' ' -f1,2 | cut -d'.' -f1)
            printf "%-30s %-15s %-20s\n" "$basename" "$size" "$date"
        fi
    done
}

# 验证备份
verify_backup() {
    local backup_file="$1"
    
    if [[ ! -f "$backup_file" ]]; then
        log_error "备份文件不存在: $backup_file"
        return 1
    fi
    
    log_info "验证备份: $backup_file"
    
    # 创建临时解压目录
    local temp_dir=$(mktemp -d)
    
    # 解压备份
    if ! tar -xzf "$backup_file" -C "$temp_dir"; then
        log_error "备份文件损坏或格式错误"
        rm -rf "$temp_dir"
        return 1
    fi
    
    # 检查备份信息文件
    local backup_name=$(basename "$backup_file" .tar.gz)
    local info_file="$temp_dir/$backup_name/backup_info.txt"
    
    if [[ -f "$info_file" ]]; then
        log_success "备份信息文件存在"
        head -10 "$info_file"
    else
        log_warning "备份信息文件不存在"
    fi
    
    # 验证校验和
    local checksums_file="$temp_dir/$backup_name/checksums.txt"
    if [[ -f "$checksums_file" ]]; then
        log_info "验证文件完整性..."
        cd "$temp_dir/$backup_name"
        if sha256sum -c checksums.txt > /dev/null 2>&1; then
            log_success "所有文件校验通过"
        else
            log_warning "部分文件校验失败"
        fi
        cd - > /dev/null
    else
        log_warning "校验和文件不存在"
    fi
    
    # 清理临时目录
    rm -rf "$temp_dir"
    
    log_success "备份验证完成"
}

# 恢复备份
restore_backup() {
    local backup_file="$1"
    
    if [[ ! -f "$backup_file" ]]; then
        log_error "备份文件不存在: $backup_file"
        return 1
    fi
    
    log_warning "恢复操作将覆盖当前文件，确认继续吗？(y/N)"
    read -r confirmation
    
    if [[ "$confirmation" != "y" && "$confirmation" != "Y" ]]; then
        log_info "恢复操作已取消"
        return
    fi
    
    log_info "开始恢复备份: $backup_file"
    
    # 创建临时解压目录
    local temp_dir=$(mktemp -d)
    
    # 解压备份
    if ! tar -xzf "$backup_file" -C "$temp_dir"; then
        log_error "备份文件解压失败"
        rm -rf "$temp_dir"
        return 1
    fi
    
    local backup_name=$(basename "$backup_file" .tar.gz)
    local restore_source="$temp_dir/$backup_name"
    
    # 恢复配置文件
    if [[ -d "$restore_source/config" ]]; then
        log_info "恢复配置文件..."
        if [[ -d "config" ]]; then
            mv config "config.backup.$(date +%s)"
        fi
        cp -r "$restore_source/config" ./
    fi
    
    # 恢复输出数据
    if [[ -d "$restore_source/output" ]]; then
        log_info "恢复输出数据..."
        if [[ -d "output" ]]; then
            mv output "output.backup.$(date +%s)"
        fi
        cp -r "$restore_source/output" ./
    fi
    
    # 恢复输入数据
    if [[ -d "$restore_source/input" ]]; then
        log_info "恢复输入数据..."
        if [[ -d "input" ]]; then
            mv input "input.backup.$(date +%s)"
        fi
        cp -r "$restore_source/input" ./
    fi
    
    # 恢复日志
    if [[ -d "$restore_source/logs" ]]; then
        log_info "恢复日志文件..."
        if [[ -d "logs" ]]; then
            mv logs "logs.backup.$(date +%s)"
        fi
        cp -r "$restore_source/logs" ./
    fi
    
    # 恢复包配置
    if [[ -f "$restore_source/package.json" ]]; then
        log_info "恢复包配置..."
        cp "$restore_source"/package*.json ./
    fi
    
    # 恢复环境配置
    if [[ -f "$restore_source/.env" ]]; then
        log_info "恢复环境配置..."
        cp "$restore_source/.env" ./
    fi
    
    # 清理临时目录
    rm -rf "$temp_dir"
    
    log_success "备份恢复完成"
    log_info "建议运行以下命令重新安装依赖:"
    echo "  npm install"
    echo "  npm run build"
}

# 清理旧备份
cleanup_old_backups() {
    local keep_count=${1:-5}
    
    log_info "清理旧备份，保留最近 $keep_count 个备份..."
    
    # 按时间排序备份文件
    ls -t "$BACKUP_DIR"/*.tar.gz 2>/dev/null | tail -n +$((keep_count + 1)) | while read -r backup; do
        log_info "删除旧备份: $(basename "$backup")"
        rm "$backup"
    done
    
    log_success "备份清理完成"
}

# 显示帮助
show_help() {
    echo "用法: $0 [选项] [参数]"
    echo ""
    echo "选项:"
    echo "  create                 创建备份"
    echo "  list                   列出备份"
    echo "  verify <备份文件>       验证备份"
    echo "  restore <备份文件>      恢复备份"
    echo "  cleanup [保留数量]      清理旧备份 (默认保留5个)"
    echo "  --include-source       创建备份时包含源代码"
    echo "  --help, -h             显示此帮助信息"
    echo ""
    echo "示例:"
    echo "  $0 create                           # 创建备份"
    echo "  $0 create --include-source          # 创建包含源代码的备份"
    echo "  $0 list                             # 列出备份"
    echo "  $0 verify backups/backup_20231201.tar.gz  # 验证备份"
    echo "  $0 restore backups/backup_20231201.tar.gz # 恢复备份"
    echo "  $0 cleanup 3                        # 清理旧备份，保留3个"
}

# 主函数
main() {
    # 默认值
    INCLUDE_SOURCE=false
    
    # 解析参数
    while [[ $# -gt 0 ]]; do
        case $1 in
            --include-source)
                INCLUDE_SOURCE=true
                shift
                ;;
            create|list|verify|restore|cleanup)
                COMMAND=$1
                shift
                break
                ;;
            --help|-h)
                show_help
                exit 0
                ;;
            *)
                log_error "未知参数: $1"
                show_help
                exit 1
                ;;
        esac
    done
    
    # 如果没有指定命令，显示帮助
    if [[ -z "$COMMAND" ]]; then
        show_help
        exit 1
    fi
    
    # 确保备份目录存在
    ensure_backup_dir
    
    # 执行命令
    case $COMMAND in
        create)
            create_backup
            ;;
        list)
            list_backups
            ;;
        verify)
            if [[ -z "$1" ]]; then
                log_error "请指定要验证的备份文件"
                exit 1
            fi
            verify_backup "$1"
            ;;
        restore)
            if [[ -z "$1" ]]; then
                log_error "请指定要恢复的备份文件"
                exit 1
            fi
            restore_backup "$1"
            ;;
        cleanup)
            cleanup_old_backups "$1"
            ;;
    esac
}

# 运行主函数
main "$@"