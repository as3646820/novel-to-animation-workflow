#!/bin/bash

# 云平台部署脚本 - AWS
# Cloud Platform Deployment Script - AWS

set -e

# 配置变量
AWS_REGION=${AWS_REGION:-"us-west-2"}
ECR_REPOSITORY_NAME=${ECR_REPOSITORY_NAME:-"novel-animation-workflow"}
CLUSTER_NAME=${CLUSTER_NAME:-"novel-animation-cluster"}
SERVICE_NAME=${SERVICE_NAME:-"novel-animation-service"}

echo "☁️ 开始AWS云平台部署..."
echo "☁️ Starting AWS cloud platform deployment..."

# 检查AWS CLI是否安装
if ! command -v aws &> /dev/null; then
    echo "❌ AWS CLI 未安装，请先安装 AWS CLI"
    echo "❌ AWS CLI is not installed, please install AWS CLI first"
    exit 1
fi

# 检查Docker是否安装
if ! command -v docker &> /dev/null; then
    echo "❌ Docker 未安装，请先安装 Docker"
    echo "❌ Docker is not installed, please install Docker first"
    exit 1
fi

# 登录AWS ECR
echo "🔐 登录AWS ECR..."
echo "🔐 Logging in to AWS ECR..."
aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $(aws sts get-caller-identity --query Account --output text).dkr.ecr.$AWS_REGION.amazonaws.com

# 创建ECR仓库（如果不存在）
echo "📦 创建ECR仓库..."
echo "📦 Creating ECR repository..."
aws ecr describe-repositories --repository-names $ECR_REPOSITORY_NAME --region $AWS_REGION || \
aws ecr create-repository --repository-name $ECR_REPOSITORY_NAME --region $AWS_REGION

# 构建Docker镜像
echo "🔨 构建Docker镜像..."
echo "🔨 Building Docker image..."
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
ECR_URI="$ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com"
docker build -t $ECR_REPOSITORY_NAME:latest .
docker tag $ECR_REPOSITORY_NAME:latest $ECR_URI/$ECR_REPOSITORY_NAME:latest

# 推送镜像到ECR
echo "📤 推送镜像到ECR..."
echo "📤 Pushing image to ECR..."
docker push $ECR_URI/$ECR_REPOSITORY_NAME:latest

# 创建ECS集群（如果不存在）
echo "🏗️ 创建ECS集群..."
echo "🏗️ Creating ECS cluster..."
aws ecs describe-clusters --clusters $CLUSTER_NAME --region $AWS_REGION || \
aws ecs create-cluster --cluster-name $CLUSTER_NAME --region $AWS_REGION

# 创建任务定义
echo "📋 创建任务定义..."
echo "📋 Creating task definition..."
cat > task-definition.json << EOF
{
  "family": "$SERVICE_NAME",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "512",
  "memory": "1024",
  "executionRoleArn": "arn:aws:iam::$ACCOUNT_ID:role/ecsTaskExecutionRole",
  "containerDefinitions": [
    {
      "name": "$SERVICE_NAME",
      "image": "$ECR_URI/$ECR_REPOSITORY_NAME:latest",
      "portMappings": [
        {
          "containerPort": 3000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "NODE_ENV",
          "value": "production"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/$SERVICE_NAME",
          "awslogs-region": "$AWS_REGION",
          "awslogs-stream-prefix": "ecs"
        }
      }
    }
  ]
}
EOF

# 注册任务定义
TASK_DEFINITION_ARN=$(aws ecs register-task-definition --cli-input-json file://task-definition.json --region $AWS_REGION --query taskDefinition.taskDefinitionArn --output text)

echo "✅ AWS部署完成！"
echo "✅ AWS deployment completed!"
echo ""
echo "🔧 下一步操作："
echo "🔧 Next steps:"
echo "1. 在AWS控制台中配置负载均衡器和安全组"
echo "1. Configure load balancer and security groups in AWS console"
echo "2. 创建ECS服务"
echo "2. Create ECS service"
echo "3. 配置自动扩缩容策略"
echo "3. Configure auto-scaling policies"
echo ""
echo "📊 任务定义ARN: $TASK_DEFINITION_ARN"
echo "📊 Task Definition ARN: $TASK_DEFINITION_ARN"

# 清理临时文件
rm -f task-definition.json
