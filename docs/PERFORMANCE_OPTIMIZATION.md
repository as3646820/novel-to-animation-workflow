# 性能优化指南

## 概述

本文档提供了针对不同硬件配置和使用场景的性能优化建议，帮助您获得最佳的"小说到动画工作流"系统性能。

## 系统要求

### 最低配置
- **CPU**: 双核 2.0GHz
- **内存**: 4GB RAM
- **存储**: 10GB 可用空间
- **网络**: 稳定的互联网连接

### 推荐配置
- **CPU**: 四核 3.0GHz 或更高
- **内存**: 8GB RAM 或更多
- **存储**: SSD，20GB 可用空间
- **网络**: 高速宽带连接

### 企业级配置
- **CPU**: 八核 3.5GHz 或更高
- **内存**: 16GB RAM 或更多
- **存储**: NVMe SSD，50GB 可用空间
- **网络**: 企业级专线连接

## 内存优化

### 1. Node.js 内存限制调整

```bash
# 增加堆内存限制到 4GB
export NODE_OPTIONS="--max-old-space-size=4096"

# 或者针对特定命令
node --max-old-space-size=4096 dist/cli.js
```

### 2. 流式处理大文件

对于大型小说文件，启用流式处理：

```javascript
// 在配置中启用流式处理
const config = {
  processing: {
    streamLargeFiles: true,
    chunkSize: 1024 * 1024, // 1MB chunks
    maxFileSize: 100 * 1024 * 1024 // 100MB
  }
};
```

### 3. 缓存策略优化

```yaml
# config/performance.yaml
cache:
  enabled: true
  strategy: "lru" # lru, fifo, lfu
  maxSize: 1000
  ttl: 3600000 # 1小时
  compression: true
```

## CPU 优化

### 1. 并行处理配置

```yaml
# config/agents-config.yaml
performance:
  parallelProcessing: true
  maxConcurrentAgents: 4
  workerThreads: true
  threadPoolSize: 2
```

### 2. Agent 执行优化

```javascript
// 为每个 Agent 设置超时和重试
const agentConfig = {
  timeout: 30000, // 30秒
  retryAttempts: 3,
  retryDelay: 1000,
  enableProfiling: true
};
```

### 3. 任务队列优化

```javascript
// 使用优先级队列
const queueConfig = {
  type: "priority",
  concurrency: 4,
  maxQueueSize: 100,
  priorityLevels: ["high", "normal", "low"]
};
```

## 存储 I/O 优化

### 1. 文件系统优化

```bash
# 对于 Linux 系统
echo 'tmpfs /tmp tmpfs defaults,noatime,nosuid,size=2G 0 0' >> /etc/fstab

# 对于 macOS
sudo sysctl -w kern.maxfiles=65536
sudo sysctl -w kern.maxfilesperproc=65536
```

### 2. 数据库优化 (如果使用)

```sql
-- PostgreSQL 优化
ALTER SYSTEM SET shared_buffers = '256MB';
ALTER SYSTEM SET effective_cache_size = '1GB';
ALTER SYSTEM SET maintenance_work_mem = '64MB';
SELECT pg_reload_conf();
```

### 3. 日志轮转配置

```yaml
# config/logging.yaml
logging:
  file:
    rotation: "daily"
    maxSize: "100MB"
    maxFiles: 7
    compression: "gzip"
```

## 网络优化

### 1. HTTP 连接池配置

```javascript
const httpConfig = {
  maxSockets: 100,
  maxFreeSockets: 10,
  timeout: 60000,
  keepAlive: true,
  keepAliveMsecs: 1000
};
```

### 2. API 调用优化

```javascript
// 批量处理 API 调用
const apiConfig = {
  batchSize: 10,
  batchTimeout: 5000,
  rateLimit: {
    windowMs: 60000,
    maxRequests: 100
  }
};
```

### 3. CDN 配置 (云端部署)

```yaml
# cloudflare.yaml
cdn:
  enabled: true
  cacheStaticAssets: true
  compression: true
  minification: true
```

## 特定场景优化

### 场景 1: 大型小说处理 (>1MB)

```bash
# 环境变量设置
export NODE_OPTIONS="--max-old-space-size=8192"
export UV_THREADPOOL_SIZE=8

# 运行命令
npm run cli process large-novel.txt --chunk-size 2MB --parallel-agents 4
```

### 场景 2: 批量处理多个文件

```bash
# 使用 GNU parallel
ls *.txt | parallel -j 4 npm run cli process {}
```

### 场景 3: 低资源配置 (<4GB RAM)

```bash
# 减少并发和内存使用
export NODE_OPTIONS="--max-old-space-size=2048"
npm run cli process novel.txt --single-thread --minimal-cache
```

### 场景 4: 高频使用场景

```bash
# 启用持久化缓存
export CACHE_PERSISTENCE=true
export REDIS_URL=redis://localhost:6379
npm run cli interactive
```

## 监控和分析

### 1. 性能监控

```javascript
// 启用内置性能监控
const monitoring = {
  enabled: true,
  metricsInterval: 30000,
  collectMemoryStats: true,
  collectCpuStats: true,
  collectResponseTime: true
};
```

### 2. 性能分析工具

```bash
# 使用 clinic.js 分析
npm install -g clinic
clinic doctor -- node dist/cli.js process novel.txt

# 使用 0x 进行火焰图分析
npm install -g 0x
0x dist/cli.js process novel.txt
```

### 3. 内存泄漏检测

```bash
# 使用 heapdump
npm install heapdump
node --inspect dist/cli.js process novel.txt
```

## Docker 性能优化

### 1. 多阶段构建优化

```dockerfile
# Dockerfile.optimized
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

FROM node:18-alpine AS runtime
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY dist ./dist
COPY config ./config
CMD ["node", "--max-old-space-size=2048", "dist/cli.js"]
```

### 2. 资源限制配置

```yaml
# docker-compose.optimized.yml
version: '3.8'
services:
  novel-workflow:
    build:
      context: .
      dockerfile: Dockerfile.optimized
    deploy:
      resources:
        limits:
          cpus: '2.0'
          memory: 2G
        reservations:
          cpus: '1.0'
          memory: 1G
    ulimits:
      nofile:
        soft: 65536
        hard: 65536
```

## 云平台优化

### AWS ECS 优化

```yaml
# task-definition-optimized.json
{
  "cpu": "2048",
  "memory": "4096",
  "containerDefinitions": [
    {
      "name": "novel-workflow",
      "environment": [
        {
          "name": "NODE_OPTIONS",
          "value": "--max-old-space-size=3072"
        },
        {
          "name": "UV_THREADPOOL_SIZE",
          "value": "8"
        }
      ],
      "ulimits": [
        {
          "name": "nofile",
          "softLimit": 65536,
          "hardLimit": 65536
        }
      ]
    }
  ]
}
```

### Google Cloud Run 优化

```yaml
# cloud-run-optimized.yaml
apiVersion: serving.knative.dev/v1
kind: Service
metadata:
  name: novel-workflow-optimized
spec:
  template:
    metadata:
      annotations:
        run.googleapis.com/cpu-throttling: "false"
        run.googleapis.com/memory: "4Gi"
        run.googleapis.com/cpu: "2"
    spec:
      containerConcurrency: 20
      containers:
      - image: gcr.io/project/novel-workflow:optimized
        env:
        - name: NODE_OPTIONS
          value: "--max-old-space-size=3072"
        resources:
          limits:
            cpu: "2"
            memory: "4Gi"
```

## 故障排除

### 常见性能问题

1. **内存溢出**
   ```bash
   # 增加 Node.js 内存限制
   export NODE_OPTIONS="--max-old-space-size=8192"
   ```

2. **CPU 占用过高**
   ```bash
   # 减少并发数
   npm run cli process novel.txt --max-concurrent-agents 2
   ```

3. **磁盘 I/O 瓶颈**
   ```bash
   # 使用内存缓存
   export TMPDIR=/dev/shm
   ```

4. **网络延迟**
   ```bash
   # 设置代理或使用 CDN
   export HTTPS_PROXY=http://proxy.company.com:8080
   ```

### 性能基准测试

```bash
# 运行性能测试
npm run benchmark

# 自定义基准测试
npm run benchmark -- --file-size 10MB --iterations 10
```

## 最佳实践总结

1. **定期监控**: 使用内置监控工具持续跟踪性能指标
2. **渐进优化**: 先优化最明显的瓶颈，再逐步细化
3. **测试验证**: 每次优化后都要进行基准测试验证效果
4. **文档记录**: 记录优化过程和结果，便于团队共享
5. **定期回顾**: 定期审查和调整优化策略

通过遵循这些优化指南，您可以显著提升系统的性能和稳定性，适应不同的使用场景和硬件条件。