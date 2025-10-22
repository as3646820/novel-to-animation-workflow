# 生产环境部署指南

## 概述

本指南详细介绍如何在不同环境中部署"小说到动画工作流"系统，包括本地服务器、云平台和容器化部署。

## 部署前准备

### 系统要求检查

```bash
# 运行环境验证脚本
./scripts/validate-environment.sh

# 或者在 Windows 上
scripts\setup-environment.bat --skip-tests
```

### 安全配置

```bash
# 创建专用的部署用户
sudo useradd -m -s /bin/bash novel-workflow
sudo usermod -aG sudo novel-workflow

# 设置适当的文件权限
chmod 750 scripts/
chmod 640 config/*.yaml
```

## 本地服务器部署

### 1. 自动化部署

```bash
# 克隆项目
git clone https://github.com/your-org/novel-to-animation-workflow.git
cd novel-to-animation-workflow

# 运行自动化安装脚本
./scripts/setup-environment.sh

# 验证安装
./scripts/validate-environment.sh
```

### 2. 手动部署步骤

```bash
# 1. 安装 Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 2. 安装项目依赖
npm install --production

# 3. 构建项目
npm run build

# 4. 创建必要目录
mkdir -p input output logs temp backups

# 5. 设置环境变量
cp .env.example .env
# 编辑 .env 文件配置生产环境参数

# 6. 测试部署
npm run cli status
```

### 3. 系统服务配置

创建 systemd 服务文件：

```ini
# /etc/systemd/system/novel-workflow.service
[Unit]
Description=Novel to Animation Workflow Service
After=network.target

[Service]
Type=simple
User=novel-workflow
WorkingDirectory=/opt/novel-workflow
Environment=NODE_ENV=production
Environment=PORT=3000
ExecStart=/usr/bin/node dist/cli.js serve
Restart=always
RestartSec=10
StandardOutput=syslog
StandardError=syslog
SyslogIdentifier=novel-workflow

[Install]
WantedBy=multi-user.target
```

启用和管理服务：

```bash
# 重载 systemd 配置
sudo systemctl daemon-reload

# 启用服务
sudo systemctl enable novel-workflow

# 启动服务
sudo systemctl start novel-workflow

# 检查状态
sudo systemctl status novel-workflow

# 查看日志
sudo journalctl -u novel-workflow -f
```

### 4. 反向代理配置 (Nginx)

```nginx
# /etc/nginx/sites-available/novel-workflow
server {
    listen 80;
    server_name your-domain.com;

    # 重定向到 HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    # SSL 配置
    ssl_certificate /path/to/ssl/cert.pem;
    ssl_certificate_key /path/to/ssl/private.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # 安全头
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";

    # 上传限制
    client_max_body_size 100M;

    # 代理配置
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }

    # 静态文件缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

## Docker 容器化部署

### 1. 单机部署

```bash
# 构建镜像
docker build -t novel-workflow:latest .

# 运行容器
docker run -d \
  --name novel-workflow \
  -p 3000:3000 \
  -v $(pwd)/input:/app/input \
  -v $(pwd)/output:/app/output \
  -v $(pwd)/logs:/app/logs \
  -e NODE_ENV=production \
  novel-workflow:latest
```

### 2. Docker Compose 部署

```bash
# 生产环境部署
docker-compose -f docker-compose.yml up -d

# 检查服务状态
docker-compose ps

# 查看日志
docker-compose logs -f novel-workflow
```

### 3. 多节点集群部署

使用 Docker Swarm：

```bash
# 初始化 Swarm
docker swarm init

# 部署栈
docker stack deploy -c docker-compose.cluster.yml novel-workflow

# 查看服务状态
docker service ls
docker service logs novel-workflow_web
```

## 云平台部署

### AWS 部署

#### 1. ECS 部署

```bash
# 1. 创建 ECR 仓库
aws ecr create-repository --repository-name novel-workflow

# 2. 登录 ECR
aws ecr get-login-password --region us-west-2 | docker login --username AWS --password-stdin ACCOUNT.dkr.ecr.us-west-2.amazonaws.com

# 3. 构建并推送镜像
docker build -t novel-workflow .
docker tag novel-workflow:latest ACCOUNT.dkr.ecr.us-west-2.amazonaws.com/novel-workflow:latest
docker push ACCOUNT.dkr.ecr.us-west-2.amazonaws.com/novel-workflow:latest

# 4. 部署 CloudFormation 栈
aws cloudformation deploy \
  --template-file cloud-deployment/aws/ecs-template.yaml \
  --stack-name novel-workflow-prod \
  --capabilities CAPABILITY_IAM \
  --parameter-overrides Environment=production DesiredCount=2
```

#### 2. Lambda 无服务器部署

```bash
# 安装 Serverless Framework
npm install -g serverless

# 部署
sls deploy --stage prod
```

### Google Cloud Platform 部署

#### 1. Cloud Run 部署

```bash
# 1. 启用必要的 API
gcloud services enable run.googleapis.com
gcloud services enable cloudbuild.googleapis.com

# 2. 构建并部署
gcloud builds submit --tag gcr.io/PROJECT-ID/novel-workflow
gcloud run deploy novel-workflow \
  --image gcr.io/PROJECT-ID/novel-workflow \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --memory 2Gi \
  --cpu 1
```

#### 2. GKE 部署

```bash
# 1. 创建集群
gcloud container clusters create novel-workflow-cluster \
  --num-nodes=3 \
  --machine-type=e2-standard-2 \
  --region=us-central1

# 2. 部署应用
kubectl apply -f cloud-deployment/gcp/k8s-deployment.yaml
```

### Microsoft Azure 部署

#### 1. Container Instances 部署

```bash
# 1. 创建资源组
az group create --name novel-workflow-rg --location eastus

# 2. 部署容器实例
az container create \
  --resource-group novel-workflow-rg \
  --name novel-workflow \
  --image your-registry/novel-workflow:latest \
  --cpu 1 \
  --memory 2 \
  --ports 3000
```

#### 2. App Service 部署

```bash
# 1. 创建 App Service Plan
az appservice plan create \
  --name novel-workflow-plan \
  --resource-group novel-workflow-rg \
  --sku B1 \
  --is-linux

# 2. 创建 Web App
az webapp create \
  --resource-group novel-workflow-rg \
  --plan novel-workflow-plan \
  --name novel-workflow-app \
  --runtime "NODE|18-lts"
```

## 监控和日志

### 1. 应用监控

```yaml
# config/monitoring.yaml
monitoring:
  enabled: true
  metrics:
    - name: workflow_duration
      type: histogram
      labels: ["workflow_type", "status"]
    - name: agent_errors
      type: counter
      labels: ["agent_name", "error_type"]
```

### 2. 日志聚合

使用 ELK Stack：

```yaml
# docker-compose.logging.yml
version: '3.8'
services:
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.5.0
    environment:
      - discovery.type=single-node
      - xpack.security.enabled=false
    ports:
      - "9200:9200"
    volumes:
      - elasticsearch_data:/usr/share/elasticsearch/data

  logstash:
    image: docker.elastic.co/logstash/logstash:8.5.0
    ports:
      - "5044:5044"
    volumes:
      - ./logstash/pipeline:/usr/share/logstash/pipeline

  kibana:
    image: docker.elastic.co/kibana/kibana:8.5.0
    ports:
      - "5601:5601"
    environment:
      - ELASTICSEARCH_HOSTS=http://elasticsearch:9200

volumes:
  elasticsearch_data:
```

### 3. 健康检查

```javascript
// health-check.js
const http = require('http');

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/health',
  method: 'GET',
  timeout: 5000
};

const req = http.request(options, (res) => {
  if (res.statusCode === 200) {
    console.log('Health check passed');
    process.exit(0);
  } else {
    console.error(`Health check failed: ${res.statusCode}`);
    process.exit(1);
  }
});

req.on('error', (err) => {
  console.error(`Health check error: ${err.message}`);
  process.exit(1);
});

req.on('timeout', () => {
  console.error('Health check timeout');
  req.destroy();
  process.exit(1);
});

req.end();
```

## 备份和恢复

### 1. 自动备份配置

```bash
# 添加到 crontab
# 每天凌晨 2 点备份
0 2 * * * /opt/novel-workflow/scripts/backup-restore.sh create

# 每周日凌晨 3 点清理旧备份
0 3 * * 0 /opt/novel-workflow/scripts/backup-restore.sh cleanup 7
```

### 2. 灾难恢复计划

```bash
# 1. 从备份恢复
./scripts/backup-restore.sh restore backups/latest_backup.tar.gz

# 2. 重建环境
./scripts/setup-environment.sh

# 3. 验证服务
./scripts/validate-environment.sh
npm run cli status
```

## 安全加固

### 1. 网络安全

```bash
# 防火墙配置
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw deny 3000/tcp  # 只允许内部访问
sudo ufw enable
```

### 2. 应用安全

```javascript
// 安全中间件
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

app.use(helmet());
app.use(rateLimit({
  windowMs: 15 * 60 * 1000, // 15 分钟
  max: 100 // 限制每个 IP 100 次请求
}));
```

### 3. 数据加密

```yaml
# 加密敏感配置
encryption:
  enabled: true
  algorithm: aes-256-gcm
  keySource: environment_variable
```

## 性能调优

### 1. 系统级优化

```bash
# 内核参数优化
echo 'net.core.somaxconn = 65535' >> /etc/sysctl.conf
echo 'net.ipv4.tcp_max_syn_backlog = 65535' >> /etc/sysctl.conf
sysctl -p
```

### 2. 应用级优化

```bash
# Node.js 优化
export NODE_OPTIONS="--max-old-space-size=4096"
export UV_THREADPOOL_SIZE=8
```

## 故障排除

### 常见问题和解决方案

1. **内存溢出**
   ```bash
   # 增加 Node.js 内存限制
   export NODE_OPTIONS="--max-old-space-size=8192"
   ```

2. **端口占用**
   ```bash
   # 查找占用端口的进程
   sudo netstat -tulpn | grep :3000
   sudo kill -9 <PID>
   ```

3. **权限问题**
   ```bash
   # 修复文件权限
   sudo chown -R novel-workflow:novel-workflow /opt/novel-workflow
   chmod -R 755 /opt/novel-workflow
   ```

### 日志分析

```bash
# 查看错误日志
tail -f logs/error.log | grep ERROR

# 统计错误类型
grep ERROR logs/app.log | awk '{print $5}' | sort | uniq -c

# 分析响应时间
grep "response_time" logs/access.log | awk '{print $NF}' | sort -n
```

## 升级和维护

### 1. 滚动升级

```bash
# 1. 备份当前版本
./scripts/backup-restore.sh create

# 2. 更新代码
git pull origin main

# 3. 更新依赖
npm update

# 4. 重新构建
npm run build

# 5. 重启服务
sudo systemctl restart novel-workflow
```

### 2. 维护窗口

```bash
# 进入维护模式
curl -X POST http://localhost:3000/api/maintenance/on

# 执行维护任务...

# 退出维护模式
curl -X POST http://localhost:3000/api/maintenance/off
```

通过遵循本指南，您可以成功地在各种环境中部署和运行"小说到动画工作流"系统，确保其稳定性、安全性和高性能。