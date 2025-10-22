#!/bin/bash

# 本地开发环境设置脚本
# Local Development Environment Setup Script

set -e

echo "🛠️ 设置本地开发环境..."
echo "🛠️ Setting up local development environment..."

# 检查Node.js版本
echo "📋 检查Node.js版本..."
echo "📋 Checking Node.js version..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装，请先安装 Node.js (推荐版本 18+)"
    echo "❌ Node.js is not installed, please install Node.js (recommended version 18+)"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2)
REQUIRED_NODE_VERSION="18.0.0"

if [ "$(printf '%s\n' "$REQUIRED_NODE_VERSION" "$NODE_VERSION" | sort -V | head -n1)" != "$REQUIRED_NODE_VERSION" ]; then
    echo "❌ Node.js 版本过低，当前版本: $NODE_VERSION，需要版本: $REQUIRED_NODE_VERSION+"
    echo "❌ Node.js version too low, current: $NODE_VERSION, required: $REQUIRED_NODE_VERSION+"
    exit 1
fi

echo "✅ Node.js 版本检查通过: $NODE_VERSION"

# 检查npm版本
echo "📋 检查npm版本..."
echo "📋 Checking npm version..."
if ! command -v npm &> /dev/null; then
    echo "❌ npm 未安装"
    echo "❌ npm is not installed"
    exit 1
fi

NPM_VERSION=$(npm -v)
echo "✅ npm 版本: $NPM_VERSION"

# 安装依赖
echo "📦 安装项目依赖..."
echo "📦 Installing project dependencies..."
npm install

# 创建必要的目录
echo "📁 创建必要的目录..."
echo "📁 Creating necessary directories..."
mkdir -p input output logs config temp

# 复制环境配置文件
if [ ! -f .env ]; then
    echo "📝 创建环境配置文件..."
    echo "📝 Creating environment configuration file..."
    cp .env.example .env
    echo "⚠️ 请编辑 .env 文件以配置您的环境变量"
    echo "⚠️ Please edit the .env file to configure your environment variables"
fi

# 复制配置文件到config目录
if [ ! -f config/agents-config.yaml ]; then
    echo "📋 复制Agent配置文件..."
    echo "📋 Copying Agent configuration file..."
    cp config/agents-config.yaml config/agents-config.yaml.backup
fi

# 构建项目
echo "🔨 构建项目..."
echo "🔨 Building project..."
npm run build

# 运行测试
echo "🧪 运行测试..."
echo "🧪 Running tests..."
npm test

# 验证安装
echo "🔍 验证安装..."
echo "🔍 Verifying installation..."
npm run verify

# 检查Git hooks
if [ -d ".git" ]; then
    echo "🔧 设置Git hooks..."
    echo "🔧 Setting up Git hooks..."
    if [ -f "scripts/pre-commit" ]; then
        cp scripts/pre-commit .git/hooks/
        chmod +x .git/hooks/pre-commit
        echo "✅ Git pre-commit hook 已设置"
        echo "✅ Git pre-commit hook has been set up"
    fi
fi

echo ""
echo "🎉 本地开发环境设置完成！"
echo "🎉 Local development environment setup completed!"
echo ""
echo "🚀 快速开始："
echo "🚀 Quick start:"
echo "1. 编辑 .env 文件配置环境变量"
echo "1. Edit the .env file to configure environment variables"
echo ""
echo "2. 运行交互式CLI："
echo "2. Run interactive CLI:"
echo "   npm run cli interactive"
echo ""
echo "3. 或处理示例文件："
echo "3. Or process sample file:"
echo "   npm run cli example"
echo ""
echo "📖 更多信息请查看 README.md"
echo "📖 For more information, see README.md"
