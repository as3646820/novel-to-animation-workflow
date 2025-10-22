# 部署指南
# Deployment Guide

本文档提供了小说到动画制作工作流的完整部署指南，包括本地开发、Docker容器化和云平台部署。

## 📋 目录

- [本地开发环境](#本地开发环境)
- [Docker容器化部署](#docker容器化部署)
- [云平台部署](#云平台部署)
- [监控和日志](#监控和日志)
- [备份和恢复](#备份和恢复)
- [性能优化](#性能优化)

## 🛠️ 本地开发环境

### 自动化设置

使用我们提供的一键设置脚本：

```bash
# 克隆项目
git clone <repository-url>
cd novel-to-animation-workflow

# 运行设置脚本
chmod +x scripts/setup-dev.sh
./scripts/setup-dev.sh
```

### 手动设置

如果您更喜欢手动设置：

1. **环境要求**
   ```bash
   # 检查Node.js版本（需要18+）
   node --version
   
   # 检查npm版本
   npm --version
   ```

2. **安装依赖**
   ```bash
   npm install
   ```

3. **环境配置**
   ```bash
   # 复制环境配置文件
   cp .env.example .env
   
   # 编辑配置文件
   nano .env
   ```

4. **构建项目**
   ```bash
   npm run build
   ```

5. **验证安装**
   ```bash
   npm run verify
   ```

## 🐳 Docker容器化部署

### 快速部署

使用Docker Compose进行一键部署：

```bash
# 运行部署脚本
chmod +x scripts/deploy.sh
./scripts/deploy.sh
```

### 手动Docker部署

1. **构建镜像**
   ```bash
   docker build -t novel-animation-workflow .
   ```

2. **运行容器**
   ```bash
   # 基本运行
   docker run -d \
     --name novel-animation-workflow \
     -p 3000:3000 \
     -v $(pwd)/input:/app/input \
     -v $(pwd)/output:/app/output \
     novel-animation-workflow
   
   # 带环境变量的运行
   docker run -d \
     --name novel-animation-workflow \
     -p 3000:3000 \
     -v $(pwd)/input:/app/input \
     -v $(pwd)/output:/app/output \
     --env-file .env \
     novel-animation-workflow
   ```

3. **使用Docker Compose**
   ```bash
   # 启动所有服务
   docker-compose up -d
   
   # 查看服务状态
   docker-compose ps
   
   # 查看日志
   docker-compose logs -f novel-animation-workflow
   
   # 停止服务
   docker-compose down
   ```

### Docker配置说明

- **Dockerfile**: 定义了应用程序的容器化配置
- **docker-compose.yml**: 包含主应用、Redis和PostgreSQL服务
- **.dockerignore**: 排除不必要的文件以减小镜像大小

## ☁️ 云平台部署

### AWS部署

使用我们的AWS部署脚本：

```bash
# 设置AWS凭证
export AWS_ACCESS_KEY_ID=your_access_key
export AWS_SECRET_ACCESS_KEY=your_secret_key
export AWS_DEFAULT_REGION=us-west-2

# 运行AWS部署脚本
chmod +x scripts/deploy-aws.sh
./scripts/deploy-aws.sh
```

#### AWS组件说明

- **Amazon ECR**: 存储Docker镜像
- **Amazon ECS**: 运行容器化应用
- **Application Load Balancer**: 流量分发
- **CloudWatch**: 监控和日志

### 其他云平台

#### Google Cloud Platform

```bash
# 构建并推送镜像到GCR
gcloud builds submit --tag gcr.io/PROJECT-ID/novel-animation-workflow

# 部署到Google Cloud Run
gcloud run deploy novel-animation-workflow \
  --image gcr.io/PROJECT-ID/novel-animation-workflow \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

#### Microsoft Azure

```bash
# 构建并推送镜像到ACR
az acr build --registry myregistry --image novel-animation-workflow .

# 部署到Azure Container Instances
az container create \
  --resource-group myResourceGroup \
  --name novel-animation-workflow \
  --image myregistry.azurecr.io/novel-animation-workflow \
  --cpu 1 \
  --memory 2
```

## 📊 监控和日志

### 日志配置

应用程序支持多级日志记录：

```bash
# 查看实时日志
tail -f logs/app.log

# 查看错误日志
grep ERROR logs/app.log

# 使用Docker查看日志
docker-compose logs -f novel-animation-workflow
```

### 监控指标

启用监控功能：

```bash
# 设置监控环境变量
export ENABLE_METRICS=true
export METRICS_PORT=9090

# 访问监控端点
curl http://localhost:9090/metrics
```

### 健康检查

```bash
# 检查应用健康状态
curl http://localhost:3000/health

# 检查详细状态
curl http://localhost:3000/status
```

## 💾 备份和恢复

### 数据备份

```bash
# 备份输出文件
tar -czf backup-$(date +%Y%m%d).tar.gz output/

# 备份配置文件
tar -czf config-backup-$(date +%Y%m%d).tar.gz config/

# 数据库备份（如果使用PostgreSQL）
docker-compose exec postgres pg_dump -U workflow_user novel_animation > db-backup.sql
```

### 数据恢复

```bash
# 恢复输出文件
tar -xzf backup-20231022.tar.gz

# 恢复配置文件
tar -xzf config-backup-20231022.tar.gz

# 数据库恢复
docker-compose exec -T postgres psql -U workflow_user novel_animation < db-backup.sql
```

## ⚡ 性能优化

### 系统优化

1. **内存优化**
   ```bash
   # 设置Node.js内存限制
   export NODE_OPTIONS="--max-old-space-size=4096"
   
   # 启用垃圾回收优化
   export NODE_OPTIONS="$NODE_OPTIONS --expose-gc"
   ```

2. **并发优化**
   ```bash
   # 设置最大并发Agent数量
   export MAX_CONCURRENT_AGENTS=10
   
   # 设置工作流超时时间
   export WORKFLOW_TIMEOUT=600000
   ```

3. **缓存优化**
   ```bash
   # 启用缓存
   export ENABLE_CACHING=true
   
   # 设置缓存TTL
   export CACHE_TTL=7200
   ```

### 硬件建议

| 组件 | 最小配置 | 推荐配置 |
|------|----------|----------|
| CPU | 2核 | 4核+ |
| 内存 | 4GB | 8GB+ |
| 存储 | 10GB | 50GB+ SSD |
| 网络 | 10Mbps | 100Mbps+ |

### 扩展策略

1. **水平扩展**
   ```yaml
   # docker-compose.yml
   services:
     novel-animation-workflow:
       deploy:
         replicas: 3
   ```

2. **垂直扩展**
   ```bash
   # 增加容器资源限制
   docker-compose up -d --scale novel-animation-workflow=2
   ```

## 🔧 故障排除

### 常见问题

1. **容器启动失败**
   ```bash
   # 检查容器日志
   docker logs novel-animation-workflow
   
   # 检查容器状态
   docker inspect novel-animation-workflow
   ```

2. **权限问题**
   ```bash
   # 修复文件权限
   sudo chown -R $USER:$USER output/
   chmod -R 755 output/
   ```

3. **网络连接问题**
   ```bash
   # 检查端口占用
   netstat -tulpn | grep :3000
   
   # 重启网络服务
   docker-compose restart
   ```

### 调试模式

```bash
# 启用调试模式
export DEBUG=true
export LOG_LEVEL=debug

# 运行调试版本
npm run cli:dev process input/debug.txt
```

## 📞 支持

如果在部署过程中遇到问题，请：

1. 查看[故障排除指南](TROUBLESHOOTING.md)
2. 检查GitHub Issues
3. 提交新的Issue并提供详细信息

---

**注意**: 在生产环境中部署前，请务必：
- 配置适当的安全设置
- 设置监控和告警
- 制定备份策略
- 进行充分的测试
