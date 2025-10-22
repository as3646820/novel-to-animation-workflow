# 🔧 故障排除指南

本文档帮助您诊断和解决使用小说到动画工作流时遇到的常见问题。

## 📋 目录

1. [🚀 安装问题](#-安装问题)
2. [💥 运行时错误](#-运行时错误)
3. [⚡ 性能问题](#-性能问题)
4. [📊 输出质量问题](#-输出质量问题)
5. [🔍 系统状态检查](#-系统状态检查)

## 🚀 安装问题

### Node.js 版本不兼容

**错误信息：**
```
ERROR: Node.js version XX is not supported. Requires >= 18.0.0
```

**解决方案：**
```bash
# 检查当前版本
node --version

# 升级 Node.js (使用 nvm)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 18
nvm use 18
```

### 依赖安装失败

**错误信息：**
```
npm ERR! peer dep missing
npm ERR! code ERESOLVE
```

**解决方案：**
```bash
# 清除缓存
npm cache clean --force

# 删除 node_modules 重新安装
rm -rf node_modules package-lock.json
npm install

# 如果仍有问题，使用 --legacy-peer-deps
npm install --legacy-peer-deps
```

### 权限问题

**错误信息：**
```
EACCES: permission denied
```

**解决方案：**
```bash
# 修改 npm 全局目录权限
mkdir ~/.npm-global
npm config set prefix '~/.npm-global'

# 添加到 PATH
echo 'export PATH=~/.npm-global/bin:$PATH' >> ~/.bashrc
source ~/.bashrc
```

## 🏃 运行时错误

### 文件不存在

**错误信息：**
```
❌ 文件不存在: my-novel.txt
```

**解决方案：**
1. 检查文件路径是否正确
2. 确保文件存在且可读
3. 使用绝对路径

```bash
# 检查文件
ls -la my-novel.txt

# 使用绝对路径
npm run cli process /full/path/to/my-novel.txt
```

### 内存不足

**错误信息：**
```
JavaScript heap out of memory
FATAL ERROR: Ineffective mark-compacts near heap limit
```

**解决方案：**
```bash
# 增加 Node.js 内存限制
export NODE_OPTIONS="--max-old-space-size=4096"

# 或者在命令中指定
NODE_OPTIONS="--max-old-space-size=4096" npm run cli process my-novel.txt
```

### TypeScript 编译错误

**错误信息：**
```
error TS18046: 'error' is of type 'unknown'
```

**解决方案：**
```bash
# 重新构建项目
npm run clean
npm run build

# 如果仍有错误，检查 TypeScript 版本
npm list typescript
npm install typescript@latest
```

## ⚡ 性能问题

### 处理速度慢

**可能原因：**
1. 文件过大
2. 分析级别过高
3. 系统资源不足

**解决方案：**
```bash
# 降低分析级别
npm run cli process my-novel.txt --level basic

# 分割大文件
split -l 1000 large-novel.txt part-

# 监控系统资源
htop  # Linux/Mac
taskmgr  # Windows
```

### 工作流卡住

**症状：**
长时间无响应，进度停滞

**解决方案：**
```bash
# 检查进程状态
ps aux | grep node

# 强制终止进程
pkill -f "novel-to-animation"

# 重启并降低负载
npm run cli process my-novel.txt --level basic
```

## 📊 输出质量问题

### 人物识别不准确

**表现：**
- 识别出过多无关"人物"
- 主要角色遗漏

**解决方案：**
1. **优化输入文本：**
   - 确保角色名称一致
   - 使用明确的人物标识
   - 避免模糊指代

2. **调整分析参数：**
   ```bash
   npm run cli process my-novel.txt --level deep
   ```

3. **手动后期处理：**
   编辑输出的 JSON 文件，合并重复角色

### 场景描述过短

**表现：**
```
warn: Scene scene_X description is too short
```

**解决方案：**
1. **丰富原文描述：**
   - 添加更多环境细节
   - 增加感官描写
   - 明确时间和地点

2. **调整视觉风格：**
   ```bash
   npm run cli process my-novel.txt --style realistic
   ```

### 对话提取不全

**表现：**
- 遗漏某些对话
- 角色归属错误

**解决方案：**
1. **规范对话格式：**
   ```
   "直接引语要用引号括起来，"角色名说。
   ```

2. **明确角色名称：**
   - 避免代词指代
   - 使用一致的称呼

## 🔍 系统状态检查

### 检查工作流状态

```bash
npm run cli status
```

**正常输出应包含：**
- ✅ 系统状态: 正常
- 🤖 已注册Agent数量: 5
- 🔄 可用工作流数量: 1

### 验证环境配置

```bash
# 检查 Node.js 版本
node --version  # 应 >= 18.0.0

# 检查 npm 版本
npm --version   # 应 >= 8.0.0

# 检查项目依赖
npm list --depth=0

# 检查构建状态
ls -la dist/
```

### 运行诊断测试

```bash
# 运行内置示例
npm run cli example

# 检查输出文件
ls -la output/

# 验证输出格式
head -20 output/animation-materials-*.json
```

## 🆘 获取帮助

### 收集诊断信息

遇到问题时，请收集以下信息：

```bash
# 系统信息
uname -a
node --version
npm --version

# 项目信息
pwd
git status
npm list

# 错误日志
npm run cli process my-novel.txt 2>&1 | tee debug.log
```

### 常用调试命令

```bash
# 详细日志
DEBUG=* npm run cli process my-novel.txt

# 检查配置
cat config/agents-config.yaml

# 验证文件编码
file -bi my-novel.txt  # 应显示 utf-8
```

## 📞 报告问题

如果以上解决方案都无法解决问题，请：

1. **收集错误信息：**
   - 完整的错误堆栈
   - 系统环境信息
   - 输入文件示例

2. **简化复现：**
   - 使用最小示例文件
   - 记录具体操作步骤

3. **提供上下文：**
   - 使用场景
   - 期望结果
   - 实际结果

---

**记住：大多数问题都有简单的解决方案。保持耐心，逐步排查！** 🎯