#!/bin/bash

# GitHub仓库创建和推送脚本
# 使用说明：请在GitHub上手动创建仓库后运行此脚本

set -e

echo "=== 小说到动画工作流 - GitHub 上传脚本 ==="
echo ""

# 检查是否在正确的目录
if [ ! -f "package.json" ] || [ ! -d "src" ]; then
    echo "❌ 错误：请在项目根目录运行此脚本"
    exit 1
fi

echo "✅ 项目目录检查通过"

# 显示当前Git状态
echo ""
echo "📋 当前Git状态："
git status

echo ""
echo "🔗 请按照以下步骤操作："
echo ""
echo "1️⃣ 在浏览器中打开 GitHub: https://github.com"
echo "2️⃣ 点击右上角的 '+' 按钮，选择 'New repository'"
echo "3️⃣ 输入仓库名称: novel-to-animation-workflow"
echo "4️⃣ 选择公开仓库 (Public)"
echo "5️⃣ 可选：添加描述 'Multi-agent collaborative workflow system for converting novels to animation production materials'"
echo "6️⃣ 不要勾选 'Add a README file'、'Add .gitignore' 或 'Choose a license'"
echo "7️⃣ 点击 'Create repository'"
echo ""
echo "创建完成后，GitHub会显示类似这样的页面："
echo "...or push an existing repository from the command line"
echo "git remote add origin https://github.com/YOUR_USERNAME/novel-to-animation-workflow.git"
echo "git branch -M main"
echo "git push -u origin main"
echo ""

# 等待用户输入GitHub仓库URL
read -p "📍 请输入您的GitHub仓库URL (例如: https://github.com/username/novel-to-animation-workflow.git): " REPO_URL

if [ -z "$REPO_URL" ]; then
    echo "❌ 错误：仓库URL不能为空"
    exit 1
fi

echo ""
echo "🚀 开始推送到GitHub..."

# 添加远程仓库
echo "📡 添加远程仓库..."
git remote add origin "$REPO_URL"

# 推送到GitHub
echo "📤 推送代码到GitHub..."
git push -u origin main

echo ""
echo "🎉 成功！代码已推送到GitHub"
echo ""
echo "📊 仓库统计："
echo "- 文件数量: $(git ls-files | wc -l)"
echo "- 总行数: $(git ls-files | xargs wc -l | tail -1)"
echo "- 仓库大小: $(du -sh . | cut -f1)"
echo ""
echo "🔗 您的仓库地址: $REPO_URL"
echo ""
echo "📝 下一步建议："
echo "1. 访问您的GitHub仓库页面"
echo "2. 检查文件是否正确上传"
echo "3. 设置仓库主题和标签"
echo "4. 考虑启用Issues和Pull Requests"
echo "5. 可以邀请协作者参与项目"
echo ""
echo "✨ 恭喜！您的工作流现在已经托管在GitHub上了！"