# 🎬 小说到动画制作工作流使用指南

欢迎使用小说到动画制作素材多Agent协作工作流！本指南将详细介绍如何使用这个强大的工具来将您的小说转换为动画制作所需的全套素材。

## 📋 目录

1. [🚀 快速开始](#-快速开始)
2. [⚙️ 安装和设置](#️-安装和设置)
3. [💻 使用方式](#-使用方式)
4. [⚙️ 配置选项](#️-配置选项)
5. [📊 输出结果](#-输出结果)
6. [❓ 常见问题](#-常见问题)
7. [🔧 高级用法](#-高级用法)

## 🚀 快速开始

### 方式一：交互式模式（推荐新手）

最简单的方式是使用交互式模式，系统会引导您一步步完成设置：

```bash
npm run cli interactive
```

或者全局安装后：
```bash
novel-to-animation interactive
```

### 方式二：命令行模式

如果您熟悉命令行，可以直接指定参数：

```bash
npm run cli process ./my-novel.txt --style anime --duration 30
```

### 方式三：运行示例

想看看系统如何工作？运行内置示例：

```bash
npm run cli example
```

## ⚙️ 安装和设置

### 1. 环境要求

- Node.js >= 18.0.0
- npm >= 8.0.0

### 2. 安装项目

```bash
# 克隆项目
git clone <repository-url>
cd novel-to-animation-workflow

# 安装依赖
npm install

# 构建项目
npm run build
```

### 3. 全局安装（可选）

如果您想在任何地方使用这个工具：

```bash
npm link
```

之后就可以直接使用 `novel-to-animation` 命令。

## 💻 使用方式详解

### 交互式模式

交互式模式是最用户友好的方式，适合初次使用：

```bash
npm run cli interactive
```

系统会依次询问：

1. **小说文件路径** - 请提供包含小说内容的文本文件
2. **视觉风格** - 选择动画的视觉风格：
   - 动漫风格 (Anime)
   - 写实风格 (Realistic) 
   - 风格化 (Stylized)
3. **目标动画时长** - 设置期望的动画时长（分钟）
4. **分析详细程度** - 选择文本分析的深度：
   - 基础分析
   - 全面分析（推荐）
   - 深度分析
5. **重点关注领域** - 选择需要特别关注的方面：
   - 情节结构
   - 人物分析
   - 场景识别
   - 情感节奏
6. **对话格式** - 选择配音台词的格式：
   - 电影格式
   - 电视剧格式
   - 舞台剧格式

### 命令行模式

#### 基本语法

```bash
novel-to-animation process <文件路径> [选项]
```

#### 可用选项

| 选项 | 简写 | 说明 | 默认值 |
|------|------|------|--------|
| `--style` | `-s` | 视觉风格 (anime/realistic/stylized) | anime |
| `--duration` | `-d` | 目标时长（分钟） | 30 |
| `--level` | `-l` | 分析级别 (basic/comprehensive/deep) | comprehensive |
| `--format` | `-f` | 对话格式 (cinematic/tv_series/theater) | cinematic |
| `--output` | `-o` | 输出目录 | ./output |

#### 示例命令

```bash
# 基本使用
npm run cli process ./novels/my-story.txt

# 指定风格和时长
npm run cli process ./novels/my-story.txt --style realistic --duration 45

# 深度分析并指定输出目录
npm run cli process ./novels/my-story.txt --level deep --output ./results

# 电视格式对话
npm run cli process ./novels/my-story.txt --format tv_series --style stylized
```

### 其他有用命令

#### 查看系统状态

```bash
npm run cli status
```

这会显示：
- 系统运行状态
- 已注册的Agent列表
- 可用的工作流信息

#### 运行内置示例

```bash
npm run cli example
```

使用系统自带的示例文本，快速了解工作流程。

## 🎛️ 配置选项

### 小说文件要求

- **格式**：纯文本文件 (.txt)
- **编码**：UTF-8
- **大小**：建议不超过 50KB（约1万字）
- **内容**：包含对话、场景描述和情节叙述

### 视觉风格详解

#### Anime（动漫风格）
- 特点：大眼睛、夸张表情、鲜艳色彩
- 适用：青春、奇幻、冒险题材
- 场景提示词特点：强调动态感和情感表达

#### Realistic（写实风格）
- 特点：真实比例、自然光影、细腻纹理
- 适用：现实题材、历史剧、成人向作品
- 场景提示词特点：注重细节和真实感

#### Stylized（风格化）
- 特点：艺术化处理、独特视觉语言
- 适用：实验性作品、艺术短片
- 场景提示词特点：强调创意和视觉冲击力

### 分析级别说明

#### Basic（基础分析）
- 快速识别主要人物和基本情节
- 适合短篇或简单故事
- 处理速度最快

#### Comprehensive（全面分析）
- 深入分析人物关系和情感变化
- 详细的场景分解和视觉元素提取
- 平衡质量和效率（推荐）

#### Deep（深度分析）
- 最细致的文本理解和情感挖掘
- 复杂的人物心理分析
- 适合长篇或复杂文学作品

## 📊 输出结果详解

工作流完成后，会在指定的输出目录生成一个JSON文件，包含以下内容：

### 1. 文本分析结果 (`analysis`)

```json
{
  "plotStructure": {
    "opening": "开端部分的分析...",
    "development": "发展部分的分析...",
    "climax": "高潮部分的分析...",
    "ending": "结尾部分的分析..."
  },
  "characters": [
    {
      "name": "角色名",
      "traits": ["性格特征"],
      "motivation": "动机描述",
      "relationships": ["与其他角色的关系"]
    }
  ],
  "scenes": [
    {
      "location": "场景地点",
      "atmosphere": "氛围描述",
      "visualElements": ["视觉元素"]
    }
  ],
  "emotionalRhythm": {
    "tensionCurve": "紧张度变化",
    "emotionalTone": "整体情感基调"
  }
}
```

### 2. 校正后的剧本 (`revision`)

```json
{
  "revisedScript": "经过优化的剧本内容",
  "adjustments": {
    "timing": "时间调整说明",
    "dialogue": "对话优化说明",
    "visualDirection": "视觉指导说明"
  }
}
```

### 3. 配音台词 (`dialogue`)

```json
{
  "lines": [
    {
      "id": "D001",
      "character": "角色名",
      "text": "对话内容",
      "emotion": "情感标签",
      "timing": "时间信息",
      "direction": "表演指导"
    }
  ],
  "characters": ["参与配音的角色列表"]
}
```

### 4. 场景提示词 (`scenes`)

```json
{
  "prompts": [
    {
      "sceneId": "S001",
      "description": "详细的场景描述",
      "composition": "构图指导",
      "lighting": "光线设置",
      "colorPalette": "色彩方案",
      "aiPrompts": {
        "qwenimage": "针对QwenImage的提示词",
        "jimeng": "针对即梦的提示词",
        "nanobanana": "针对NanoBanana的提示词"
      }
    }
  ]
}
```

### 5. 总结报告 (`summary`)

```json
{
  "workflowPerformance": "工作流执行情况",
  "improvements": [
    {
      "area": "改进领域",
      "suggestion": "具体建议",
      "priority": "优先级"
    }
  ],
  "characterDatabase": [
    {
      "name": "角色名",
      "profile": "角色简介",
      "personality": "性格分析",
      "development": "成长轨迹"
    }
  ]
}
```

## ❓ 常见问题

### Q: 支持哪些小说格式？

A: 目前支持纯文本(.txt)格式。建议使用UTF-8编码，避免特殊字符。

### Q: 处理时间大概多久？

A: 取决于文本长度和分析级别：
- 短篇（1000字）：基础分析约1-2分钟
- 中篇（5000字）：全面分析约3-5分钟
- 长篇（10000字）：深度分析约5-10分钟

### Q: 可以处理中文小说吗？

A: 完全支持！系统专门针对中文文本进行了优化。

### Q: 生成的场景提示词如何使用？

A: 您可以将生成的提示词复制到各种AI图像生成工具中：
- **QwenImage**: 使用 `aiPrompts.qwenimage` 字段
- **即梦**: 使用 `aiPrompts.jimeng` 字段  
- **NanoBanana**: 使用 `aiPrompts.nanobanana` 字段

### Q: 如何提高输出质量？

A: 建议：
1. 提供清晰、结构良好的小说文本
2. 选择合适的分析级别
3. 明确指定视觉风格偏好
4. 根据反馈调整参数重新运行

### Q: 处理失败怎么办？

A: 首先检查：
1. 小说文件是否存在且可读
2. 文件大小是否合理（建议小于50KB）
3. 网络连接是否正常（如果使用在线AI服务）

如果问题持续，可以使用 `npm run cli status` 检查系统状态。

## 🔧 高级用法

### 批量处理

您可以编写脚本来批量处理多个文件：

```bash
#!/bin/bash
for file in novels/*.txt; do
    echo "Processing $file..."
    npm run cli process "$file" --output "./results/$(basename "$file" .txt)"
done
```

### 自定义配置

编辑 `config/agents-config.yaml` 文件来自定义：

- Agent参数设置
- 工作流步骤配置
- 数据映射规则
- 错误处理策略

### API集成

您也可以在自己的代码中使用这个工作流：

```javascript
import { NovelToAnimationWorkflow } from './src/index';

async function processMyNovel() {
    const workflow = new NovelToAnimationWorkflow();
    await workflow.initialize();
    
    const result = await workflow.processNovel(novelText, {
        analysisRequirements: {
            detailLevel: 'comprehensive',
            focusAreas: ['plot', 'characters']
        },
        visualStyle: 'anime'
    });
    
    console.log('处理完成！', result);
}
```

---

## 🎉 开始您的创作之旅！

现在您已经掌握了如何使用这个强大的小说到动画转换工具。无论是个人创作还是专业制作，这个工作流都能为您提供高质量的动画制作素材。

如果您在使用过程中遇到任何问题，欢迎查阅文档或寻求社区支持。祝您创作愉快！