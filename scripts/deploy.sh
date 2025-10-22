#!/bin/bash

# 小说到动画制作工作流 - 快速部署脚本
# Novel to Animation Workflow - Quick Setup Script

set -e

echo "🚀 开始部署小说到动画制作工作流..."
echo "🚀 Starting Novel to Animation Workflow deployment..."

# 检查Docker是否安装
if ! command -v docker &> /dev/null; then
    echo "❌ Docker 未安装，请先安装 Docker"
    echo "❌ Docker is not installed, please install Docker first"
    exit 1
fi

# 检查Docker Compose是否安装
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose 未安装，请先安装 Docker Compose"
    echo "❌ Docker Compose is not installed, please install Docker Compose first"
    exit 1
fi

# 创建必要的目录
echo "📁 创建必要的目录..."
echo "📁 Creating necessary directories..."
mkdir -p input output config logs

# 复制示例配置文件
if [ ! -f config/.env ]; then
    echo "📝 创建配置文件..."
    echo "📝 Creating configuration files..."
    cp .env.example config/.env
fi

# 构建并启动容器
echo "🔨 构建Docker镜像..."
echo "🔨 Building Docker image..."
docker-compose build

echo "🚀 启动服务..."
echo "🚀 Starting services..."
docker-compose up -d

# 等待服务启动
echo "⏳ 等待服务启动..."
echo "⏳ Waiting for services to start..."
sleep 10

# 检查服务状态
echo "✅ 检查服务状态..."
echo "✅ Checking service status..."
docker-compose ps

# 显示使用说明
echo ""
echo "🎉 部署完成！"
echo "🎉 Deployment completed!"
echo ""
echo "📖 使用方法："
echo "📖 Usage:"
echo "1. 将小说文件放入 input/ 目录"
echo "1. Place your novel files in the input/ directory"
echo ""
echo "2. 运行工作流："
echo "2. Run the workflow:"
echo "   docker-compose exec novel-animation-workflow npm run cli process input/your-novel.txt"
echo ""
echo "3. 查看输出结果："
echo "3. View output results:"
echo "   ls -la output/"
echo ""
echo "4. 查看日志："
echo "4. View logs:"
echo "   docker-compose logs -f novel-animation-workflow"
echo ""
echo "🔧 更多配置选项请查看 config/ 目录"
echo "🔧 For more configuration options, check the config/ directory"
