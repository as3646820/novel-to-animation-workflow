#!/bin/bash

# GitHub Repository Configuration Script
# 用于设置GitHub仓库的主题标签、描述和其他元数据

set -e

echo "🔧 开始配置GitHub仓库..."

# 检查是否安装了GitHub CLI
if ! command -v gh &> /dev/null; then
    echo "❌ GitHub CLI未安装，请先安装gh命令"
    exit 1
fi

# 检查是否已登录GitHub
if ! gh auth status &> /dev/null; then
    echo "❌ 未登录GitHub，请先运行: gh auth login"
    exit 1
fi

# 仓库名称（可以根据实际情况修改）
REPO_NAME="novel-to-animation-workflow"
REPO_OWNER=$(gh api user --jq '.login')

echo "📝 配置仓库: $REPO_OWNER/$REPO_NAME"

# 设置仓库描述
echo "📄 设置仓库描述..."
gh repo edit "$REPO_OWNER/$REPO_NAME" \
    --description "🎬 Multi-agent collaborative workflow system for converting novels to animation production materials" \
    --homepage "https://github.com/$REPO_OWNER/$REPO_NAME#readme" \
    --visibility public

# 设置仓库主题标签
echo "🏷️ 设置仓库主题标签..."
gh api "repos/$REPO_OWNER/$REPO_NAME/topics" \
    --method PUT \
    --field names="[
        \"ai\",
        \"animation\",
        \"workflow\",
        \"multi-agent\",
        \"novel-adaptation\",
        \"text-processing\",
        \"typescript\",
        \"nodejs\",
        \"cli-tool\",
        \"automation\",
        \"content-generation\",
        \"creative-ai\",
        \"storytelling\",
        \"media-production\",
        \"nlp\",
        \"machine-learning\",
        \"open-source\",
        \"productivity-tools\"
    ]" \
    --silent

# 设置仓库的主要语言（如果需要）
echo "💻 设置主要语言..."
gh api "repos/$REPO_OWNER/$REPO_NAME/languages" --silent

# 启用仓库功能
echo "⚙️ 启用仓库功能..."

# 启用Issues
gh api "repos/$REPO_OWNER/$REPO_NAME" \
    --method PATCH \
    --field has_issues=true \
    --silent

# 启用Projects
gh api "repos/$REPO_OWNER/$REPO_NAME" \
    --method PATCH \
    --field has_projects=true \
    --silent

# 启用Wiki
gh api "repos/$REPO_OWNER/$REPO_NAME" \
    --method PATCH \
    --field has_wiki=true \
    --silent

# 启用Downloads
gh api "repos/$REPO_OWNER/$REPO_NAME" \
    --method PATCH \
    --field has_downloads=true \
    --silent

# 设置默认分支保护规则
echo "🛡️ 设置分支保护规则..."
gh api "repos/$REPO_OWNER/$REPO_NAME/branches/main/protection" \
    --method PUT \
    --field required_status_checks='{"strict":true,"contexts":["ci/cd"]}' \
    --field enforce_admins=true \
    --field required_pull_request_reviews='{"required_approving_review_count":1,"dismiss_stale_reviews":true,"require_code_owner_reviews":false}' \
    --field restrictions=null \
    --allow_force_pushes=false \
    --allow_deletions=false \
    --silently || echo "⚠️ 分支保护规则设置失败（可能需要管理员权限）"

# 创建仓库标签
echo "🏷️ 创建自定义标签..."

# 定义标签列表
declare -A LABELS=(
    ["bug"]="🐛 Bug"
    ["enhancement"]="✨ Enhancement"
    ["feature"]="🚀 Feature"
    ["documentation"]="📚 Documentation"
    ["question"]="❓ Question"
    ["help-wanted"]="🤝 Help Wanted"
    ["good-first-issue"]="🌟 Good First Issue"
    ["priority-high"]="🔥 High Priority"
    ["priority-medium"]="⚡ Medium Priority"
    ["priority-low"]="🔵 Low Priority"
    ["dependencies"]="📦 Dependencies"
    ["security"]="🔒 Security"
    ["performance"]="⚡ Performance"
    ["refactoring"]="♻️ Refactoring"
    ["testing"]="✅ Testing"
    ["deployment"]="🚀 Deployment"
    ["ci/cd"]="🔄 CI/CD"
    ["wontfix"]="🚫 Won't Fix"
    ["duplicate"]="🔄 Duplicate"
    ["invalid"]="❌ Invalid"
)

# 创建标签
for label_key in "${!LABELS[@]}"; do
    label_value="${LABELS[$label_key]}"
    echo "  创建标签: $label_value"
    gh label create "$label_key" \
        --repo "$REPO_OWNER/$REPO_NAME" \
        --description "$label_value" \
        --color "$(get_label_color "$label_key")" \
        --force 2>/dev/null || echo "    标签已存在或创建失败"
done

# 辅助函数：获取标签颜色
get_label_color() {
    case "$1" in
        "bug") echo "d73a4a" ;;
        "enhancement"|"feature") echo "a2eeef" ;;
        "documentation") echo "0075ca" ;;
        "question") echo "d876e3" ;;
        "help-wanted") echo "008672" ;;
        "good-first-issue") echo "7057ff" ;;
        "priority-high") echo "ee0701" ;;
        "priority-medium") echo "fbca04" ;;
        "priority-low") echo "128A0C" ;;
        "dependencies") echo "0366d6" ;;
        "security") echo "ee0701" ;;
        "performance") echo "1d76db" ;;
        "refactoring") echo "f1e05a" ;;
        "testing") echo "5319e7" ;;
        "deployment") echo "0075ca" ;;
        "ci/cd") echo "6f42c1" ;;
        "wontfix") echo "ffffff" ;;
        "duplicate") echo "cfd3d7" ;;
        "invalid") echo "e4e669" ;;
        *) echo "ededed" ;;
    esac
}

# 设置仓库社会预览
echo "🖼️ 设置社会预览..."
if [ -f "docs/social-preview/social-preview.png" ]; then
    echo "  社会预览图片已存在于 docs/social-preview/"
else
    echo "  ⚠️ 社会预览图片不存在，跳过"
fi

# 显示仓库信息
echo ""
echo "✅ 仓库配置完成！"
echo ""
echo "📊 仓库信息:"
gh repo view "$REPO_OWNER/$REPO_NAME" --web

echo ""
echo "🏷️ 主题标签:"
gh api "repos/$REPO_OWNER/$REPO_NAME/topics" --jq '.names[]' | sed 's/^/  - /'

echo ""
echo "🎯 下一步建议:"
echo "1. 访问仓库主页检查配置效果"
echo "2. 上传社会预览图片到 docs/social-preview/"
echo "3. 配置GitHub Pages（如果需要）"
echo "4. 设置团队协作者权限"
echo "5. 创建第一个Release"

echo ""
echo "🔗 有用链接:"
echo "- 仓库主页: https://github.com/$REPO_OWNER/$REPO_NAME"
echo "- 设置页面: https://github.com/$REPO_OWNER/$REPO_NAME/settings"
echo "- 标签管理: https://github.com/$REPO_OWNER/$REPO_NAME/labels"
echo "- 主题设置: https://github.com/$REPO_OWNER/$REPO_NAME/settings"

echo ""
echo "🎉 GitHub仓库配置完成！"