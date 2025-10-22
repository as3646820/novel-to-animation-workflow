# 小说到动画制作工作流 - 环境配置指南

## 🌍 环境变量配置

### 必需的环境变量

```bash
# 应用基本配置
NODE_ENV=production                    # 运行环境: development, production, test
PORT=3000                             # 应用端口
LOG_LEVEL=info                        # 日志级别: debug, info, warn, error

# 工作流配置
MAX_CONCURRENT_AGENTS=5               # 最大并发Agent数量
WORKFLOW_TIMEOUT=300000               # 工作流超时时间(毫秒)
AGENT_EXECUTION_TIMEOUT=60000         # 单个Agent执行超时时间(毫秒)

# 输入输出配置
INPUT_DIR=./input                     # 输入文件目录
OUTPUT_DIR=./output                   # 输出文件目录
TEMP_DIR=./temp                       # 临时文件目录
CONFIG_DIR=./config                   # 配置文件目录

# 文件处理配置
MAX_FILE_SIZE=10485760                # 最大文件大小(字节) = 10MB
SUPPORTED_FILE_TYPES=.txt,.md,.docx   # 支持的文件类型
```

### 可选的环境变量

```bash
# 数据库配置（如果使用持久化存储）
DATABASE_URL=postgresql://user:pass@localhost:5432/dbname
REDIS_URL=redis://localhost:6379

# AI服务配置（如果使用外部AI服务）
OPENAI_API_KEY=sk-your-openai-key
ANTHROPIC_API_KEY=sk-your-anthropic-key
GOOGLE_AI_API_KEY=your-google-ai-key

# 缓存配置
ENABLE_CACHING=true                   # 启用缓存
CACHE_TTL=3600                        # 缓存生存时间(秒)
CACHE_TYPE=memory                     # 缓存类型: memory, redis

# 安全配置
ENABLE_RATE_LIMITING=true             # 启用速率限制
RATE_LIMIT_WINDOW=900000              # 速率限制窗口(毫秒)
RATE_LIMIT_MAX_REQUESTS=100           # 窗口内最大请求数
CORS_ORIGIN=*                         # CORS允许的来源

# 监控配置
ENABLE_METRICS=true                   # 启用性能指标
METRICS_PORT=9090                     # 指标端口
HEALTH_CHECK_INTERVAL=30000           # 健康检查间隔(毫秒)

# 日志配置
LOG_FILE=./logs/app.log               # 日志文件路径
LOG_MAX_SIZE=10m                      # 日志文件最大大小
LOG_MAX_FILES=5                       # 保留的日志文件数量
ENABLE_LOG_ROTATION=true              # 启用日志轮转

# 性能配置
ENABLE_PERFORMANCE_MONITORING=true    # 启用性能监控
PERFORMANCE_SAMPLE_RATE=0.1           # 性能采样率
MEMORY_THRESHOLD_WARNING=80           # 内存警告阈值(%)
MEMORY_THRESHOLD_CRITICAL=95          # 内存危险阈值(%)
CPU_THRESHOLD_WARNING=80              # CPU警告阈值(%)
CPU_THRESHOLD_CRITICAL=95             # CPU危险阈值(%)
```

## 🔧 配置文件说明

### 主配置文件 (.env)

```bash
# 复制模板文件
cp .env.example .env

# 编辑配置
nano .env
```

### 监控配置 (config/monitoring.env)

```bash
# 复制监控配置
cp config/monitoring.env config/.env.monitoring

# 编辑监控设置
nano config/.env.monitoring
```

### Agent配置 (config/agents-config.yaml)

Agent的行为和参数通过YAML文件配置：

```yaml
agents:
  text-analysis:
    enabled: true
    timeout: 60000
    max_retries: 3
    parameters:
      analysis_depth: deep
      include_emotions: true
  
  content-revision:
    enabled: true
    timeout: 120000
    max_retries: 3
    parameters:
      revision_style: professional
      preserve_original_tone: true
```

## 🏗️ 不同环境的配置

### 开发环境

```bash
# .env.development
NODE_ENV=development
LOG_LEVEL=debug
PORT=3000
ENABLE_CACHING=false
ENABLE_METRICS=false
MAX_CONCURRENT_AGENTS=2
```

### 测试环境

```bash
# .env.test
NODE_ENV=test
LOG_LEVEL=warn
PORT=3001
ENABLE_CACHING=false
ENABLE_METRICS=true
MAX_CONCURRENT_AGENTS=3
```

### 生产环境

```bash
# .env.production
NODE_ENV=production
LOG_LEVEL=info
PORT=3000
ENABLE_CACHING=true
ENABLE_METRICS=true
MAX_CONCURRENT_AGENTS=10
ENABLE_RATE_LIMITING=true
```

## 🔐 安全配置

### API密钥管理

```bash
# 方法1: 环境变量
export OPENAI_API_KEY="your-api-key-here"

# 方法2: 密钥文件
echo "your-api-key-here" > config/secrets/openai.key
chmod 600 config/secrets/openai.key

# 方法3: Docker secrets
echo "your-api-key-here" | docker secret create openai_api_key -
```

### 权限配置

```bash
# 设置正确的文件权限
chmod 755 input/ output/ temp/
chmod 644 config/*.yaml
chmod 600 config/.env*

# 设置用户权限
sudo chown -R app:app /opt/novel-animation-workflow
```

### 网络安全

```bash
# 防火墙配置
ufw allow 3000/tcp
ufw allow 9090/tcp
ufw deny 5432/tcp  # 仅内部访问数据库
ufw enable

# SSL/TLS配置
certbot --nginx -d your-domain.com
```

## 📊 性能调优

### 内存优化

```bash
# Node.js内存限制
export NODE_OPTIONS="--max-old-space-size=4096"

# 垃圾回收优化
export NODE_OPTIONS="$NODE_OPTIONS --expose-gc --max-semi-space-size=128"
```

### 并发优化

```bash
# 增加并发数
export MAX_CONCURRENT_AGENTS=20

# 调整超时时间
export WORKFLOW_TIMEOUT=600000
export AGENT_EXECUTION_TIMEOUT=120000
```

### 缓存优化

```bash
# Redis缓存配置
export CACHE_TYPE=redis
export REDIS_URL=redis://localhost:6379
export CACHE_TTL=7200

# 内存缓存配置
export CACHE_TYPE=memory
export CACHE_MAX_SIZE=1000
export CACHE_TTL=3600
```

## 🐳 Docker环境配置

### Docker Compose环境变量

```yaml
# docker-compose.override.yml
version: '3.8'
services:
  novel-animation-workflow:
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://postgres:password@postgres:5432/novel_animation
      - REDIS_URL=redis://redis:6379
    volumes:
      - ./config/.env:/app/.env:ro
      - ./config/.env.monitoring:/app/config/.env.monitoring:ro
```

### 多环境Docker配置

```bash
# 开发环境
docker-compose -f docker-compose.yml -f docker-compose.dev.yml up -d

# 生产环境
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# 测试环境
docker-compose -f docker-compose.yml -f docker-compose.test.yml up -d
```

## ☁️ 云平台环境配置

### AWS环境变量

```bash
# AWS配置
export AWS_REGION=us-west-2
export AWS_ACCOUNT_ID=123456789012

# EKS配置
export EKS_CLUSTER_NAME=novel-animation-cluster
export EKS_NAMESPACE=production

# S3配置
export S3_BUCKET_NAME=novel-animation-storage
export S3_BACKUP_BUCKET=novel-animation-backups
```

### Google Cloud环境变量

```bash
# GCP配置
export GOOGLE_CLOUD_PROJECT=my-project
export GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json

# GKE配置
export GKE_CLUSTER_NAME=novel-animation-cluster
export GKE_ZONE=us-central1-a

# Cloud Storage配置
export GCS_BUCKET_NAME=novel-animation-storage
```

### Azure环境变量

```bash
# Azure配置
export AZURE_SUBSCRIPTION_ID=your-subscription-id
export AZURE_RESOURCE_GROUP=novel-animation-rg

# AKS配置
export AKS_CLUSTER_NAME=novel-animation-cluster
export AKS_RESOURCE_GROUP=novel-animation-rg

# Blob Storage配置
export AZURE_STORAGE_ACCOUNT=novelanimationstorage
export AZURE_CONTAINER_NAME=workflow-files
```

## 🔍 环境验证

### 配置验证脚本

```bash
#!/bin/bash
# scripts/validate-env.sh

echo "🔍 验证环境配置..."

# 检查必需的环境变量
required_vars=("NODE_ENV" "PORT" "INPUT_DIR" "OUTPUT_DIR")
for var in "${required_vars[@]}"; do
    if [[ -z "${!var}" ]]; then
        echo "❌ 缺少必需的环境变量: $var"
        exit 1
    fi
done

# 检查目录是否存在
dirs=("$INPUT_DIR" "$OUTPUT_DIR" "$TEMP_DIR" "$CONFIG_DIR")
for dir in "${dirs[@]}"; do
    if [[ ! -d "$dir" ]]; then
        echo "📁 创建目录: $dir"
        mkdir -p "$dir"
    fi
done

# 检查端口是否被占用
if lsof -Pi :$PORT -sTCP:LISTEN -t >/dev/null ; then
    echo "⚠️ 端口 $PORT 已被占用"
else
    echo "✅ 端口 $PORT 可用"
fi

echo "✅ 环境配置验证完成"
```

### 健康检查

```bash
# 检查应用健康状态
curl -f http://localhost:$PORT/health || exit 1

# 检查指标端点
curl -f http://localhost:9090/metrics || exit 1

# 检查日志输出
tail -n 10 $LOG_FILE
```

## 🚨 故障排除

### 常见配置问题

1. **环境变量未生效**
   ```bash
   # 重新加载环境变量
   source .env
   
   # 重启服务
   docker-compose restart
   ```

2. **权限问题**
   ```bash
   # 修复文件权限
   sudo chown -R $USER:$USER .
   chmod -R 755 input/ output/
   ```

3. **端口冲突**
   ```bash
   # 查找占用端口的进程
   lsof -i :3000
   
   # 杀死进程
   kill -9 <PID>
   ```

### 调试模式

```bash
# 启用调试模式
export DEBUG=true
export LOG_LEVEL=debug

# 运行调试版本
npm run cli:dev process input/debug.txt
```

---

**注意**: 
- 🔒 不要在代码中硬编码敏感信息
- 🔄 定期轮换API密钥和密码
- 📝 保持配置文件的版本控制
- 🧪 在生产环境部署前充分测试配置
