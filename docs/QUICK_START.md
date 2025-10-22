# 🚀 快速入门指南

## 一分钟上手

想要立即体验小说到动画转换工作流？按照以下步骤即可：

### 1. 启动交互式模式

```bash
npm run cli interactive
```

### 2. 或者直接运行示例

```bash
npm run cli example
```

### 3. 处理自己的小说文件

```bash
npm run cli process ./examples/sample-novel.txt
```

## 📋 常用命令速查

| 命令 | 功能 | 示例 |
|------|------|------|
| 🎯 `interactive` | 交互式模式 | `npm run cli interactive` |
| 📄 `process <文件>` | 处理指定文件 | `npm run cli process my.txt` |
| 🎬 `example` | 运行内置示例 | `npm run cli example` |
| 📊 `status` | 查看系统状态 | `npm run cli status` |

## 🎛️ 参数选项

```bash
npm run cli process <文件> [选项]
```

- `--style anime` - 动漫风格
- `--duration 30` - 目标时长30分钟
- `--level comprehensive` - 全面分析
- `--format cinematic` - 电影格式对话
- `--output ./results` - 输出到results目录

## 📁 输出文件位置

处理完成后，结果保存在：
- 默认：`./output/animation-materials-时间戳.json`
- 自定义：`--output` 指定的目录

## 🔧 问题排查

### 常见错误及解决方法

1. **文件不存在**
   ```
   ❌ 文件不存在: my-novel.txt
   ```
   ✅ 检查文件路径是否正确

2. **权限问题**
   ```
   ❌ 无法读取文件
   ```
   ✅ 确保文件有读取权限

3. **内存不足**
   ```
   ❌ 内存溢出
   ```
   ✅ 分割大文件或减少分析深度

## 💡 最佳实践

1. **文件准备**
   - 使用UTF-8编码的纯文本文件
   - 文件大小建议小于50KB
   - 包含清晰的对话和场景描述

2. **参数选择**
   - 新手使用默认参数
   - 大型作品选择 `basic` 分析级别
   - 重要项目选择 `deep` 分析级别

3. **风格选择**
   - 青春题材 → `anime`
   - 现实题材 → `realistic`
   - 艺术创作 → `stylized`

## 📞 获取帮助

遇到问题时：

1. 查看详细文档：`docs/USER_GUIDE.md`
2. 检查系统状态：`npm run cli status`
3. 运行示例确认环境：`npm run cli example`

---

**准备好了吗？开始您的创作之旅吧！** 🎬✨