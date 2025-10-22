# 🔥 开发环境使用指南

## 概述

本项目支持热重载开发环境，让您在本地开发时能够实时看到代码修改的效果，无需手动重启应用程序。

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 启动热重载开发模式

#### 交互式开发模式
```bash
npm run dev:interactive
```

#### CLI开发模式
```bash
npm run cli:dev
```

#### 监控模式
```bash
npm run cli:watch
```

## 🔧 开发命令详解

### 核心开发命令

| 命令 | 功能 | 说明 |
|------|------|------|
| `npm run dev:interactive` | 交互式开发模式 | 支持热重载的交互式CLI |
| `npm run cli:dev` | CLI开发模式 | 开发版CLI，支持实时配置更新 |
| `npm run cli:watch` | 文件监控模式 | 自动监控文件变化并重启 |
| `npm run dev` | 主程序开发模式 | 监控主程序文件变化 |

### 实时预览功能

在开发模式下，您可以使用以下命令进行实时预览：

```bash
# 启动实时预览模式
NODE_ENV=development npx ts-node src/cli-dev.ts live-preview examples/sample-novel.txt

# 或者使用简化命令
npm run cli:dev -- live-preview examples/sample-novel.txt
```

这将：
- 监控指定文件的变化
- 当文件被修改时自动重新处理
- 实时显示最新的处理结果

## 📁 监控的文件类型

热重载系统会监控以下文件的变化：

- `src/**/*.ts` - 所有TypeScript源代码文件
- `config/*.yaml` - YAML配置文件
- `config/*.json` - JSON配置文件

## ⚙️ 配置文件

### nodemon.json

项目的热重载行为由 `nodemon.json` 配置文件控制：

```json
{
  "watch": ["src/**/*"],
  "ext": "ts,json,yaml",
  "ignore": ["dist/**/*", "node_modules/**/*", "output/**/*", "logs/**/*"],
  "exec": "ts-node src/cli.ts",
  "env": {
    "NODE_ENV": "development"
  },
  "delay": 1000,
  "verbose": true,
  "restartable": "rs",
  "colours": true,
  "legacyWatch": false
}
```

### 关键配置说明

- `watch`: 指定要监控的目录
- `ext`: 监控的文件扩展名
- `ignore`: 忽略的文件和目录
- `delay`: 重启延迟时间（毫秒）
- `restartable`: 手动重启命令

## 🔄 热重载特性

### 1. 代码修改实时生效

当您修改任何源代码文件时，系统会自动：
1. 检测文件变化
2. 重新编译TypeScript代码
3. 重启应用程序
4. 保持当前会话状态

### 2. 配置动态更新

在开发模式下，您可以：
- 实时修改配置文件
- 无需重启即可应用新配置
- 使用 `reload-config` 命令手动重载配置

### 3. 智能缓存管理

系统会智能地：
- 清除过期的模块缓存
- 保留有效的会话数据
- 优化内存使用

## 💡 开发技巧

### 1. 快速测试修改

```bash
# 在一个终端中启动热重载
npm run dev:interactive

# 在另一个终端中修改代码
# 修改会自动生效
```

### 2. 调试特定功能

```bash
# 只监控特定文件
nodemon --watch src/agents --ext ts --exec "ts-node src/cli-dev.ts status"
```

### 3. 性能监控

在开发模式下，系统会显示：
- 文件变化检测时间
- 重启耗时
- 内存使用情况

## 🛠️ 故障排除

### 常见问题

#### 1. 热重载不工作

**解决方案：**
```bash
# 检查nodemon是否正确安装
npm list nodemon

# 重新安装nodemon
npm uninstall nodemon
npm install --save-dev nodemon
```

#### 2. 文件变化检测延迟

**解决方案：**
调整 `nodemon.json` 中的 `delay` 配置：
```json
{
  "delay": 500
}
```

#### 3. 内存占用过高

**解决方案：**
1. 定期重启开发服务器
2. 检查是否有内存泄漏
3. 调整监控的文件范围

### 调试模式

启用详细日志输出：

```bash
DEBUG=nodemon:* npm run dev:interactive
```

## 📊 性能优化

### 1. 减少监控范围

如果项目很大，可以减少监控的文件范围：

```json
{
  "watch": ["src/core/**/*", "src/agents/**/*"]
}
```

### 2. 排除不必要的文件

在 `nodemon.json` 中添加更多忽略规则：

```json
{
  "ignore": [
    "dist/**/*",
    "node_modules/**/*",
    "output/**/*",
    "logs/**/*",
    "**/*.test.ts",
    "**/*.spec.ts"
  ]
}
```

### 3. 使用增量构建

对于大型项目，考虑使用增量构建工具：

```bash
npm install --save-dev tsc-watch
```

然后在 `package.json` 中：
```json
{
  "scripts": {
    "dev:fast": "tsc-watch --onSuccess \"node dist/cli.js\""
  }
}
```

## 🎯 最佳实践

### 1. 开发工作流

1. 启动热重载开发模式
2. 进行代码修改
3. 观察自动重载效果
4. 测试功能是否正常
5. 提交代码

### 2. 分支管理

- 在功能分支中使用热重载
- 主分支保持稳定
- 定期合并经过测试的更改

### 3. 团队协作

- 统一开发环境配置
- 共享 `nodemon.json` 配置
- 记录常见的开发问题和解决方案

## 📚 相关资源

- [Nodemon官方文档](https://nodemon.io/)
- [TypeScript手册](https://www.typescriptlang.org/docs/)
- [Node.js调试指南](https://nodejs.org/en/docs/guides/debugging-getting-started/)

---

如有其他问题，请参考 [故障排除指南](./TROUBLESHOOTING.md) 或联系开发团队。