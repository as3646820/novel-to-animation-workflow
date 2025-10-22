# 小说到动画制作素材多Agent协作工作流

这是一个基于多Agent协作的系统，用于将小说原文转换为动画制作所需的全套素材。系统通过五个专门化的Agent协同工作，完成从文本分析到视觉素材生成的完整流程。

## 🏗️ 系统架构

### 五个核心Agent

1. **小说文本分析Agent** (`text-analysis-agent`)
   - 深度理解小说原文
   - 提取情节结构、人物解析、场景识别、情感节奏

2. **内容校正Agent** (`content-revision-agent`)
   - 根据用户要求校正内容
   - 调整美术导向、时间限制、对话优化

3. **配音台词提取Agent** (`dialogue-extraction-agent`)
   - 从改善的剧本中提取配音台词
   - 格式化输出，添加情感标签

4. **场景提示词生成Agent** (`scene-generation-agent`)
   - 生成高质量的场景描述
   - 支持多种图像生成工具（qwenimage、即梦、nanobanana）

5. **总结记录Agent** (`summary-agent`)
   - 整理工作成果
   - 记录人物信息，提供改进建议

### 工作流程

```
小说原文 → 文本分析 → 内容校正 → 台词提取 → 场景生成 → 总结记录
    ↓         ↓         ↓         ↓         ↓         ↓
  输入数据   结构分析   剧本优化   对话整理   视觉设计   最终报告
```

## 🚀 快速开始

### 环境要求

- Node.js >= 18.0.0
- npm >= 8.0.0
- TypeScript >= 5.0.0

### 🚀 一键环境配置

```bash
# Linux/macOS 用户
./scripts/setup-environment.sh

# Windows 用户
scripts\setup-environment.bat

# 验证环境配置
./scripts/validate-environment.sh
```

### 手动安装

```bash
cd novel-to-animation-workflow
npm install
npm run build
```

### 运行示例

```bash
npm start
```

### 开发模式

```bash
# 普通开发模式
npm run dev

# 🔥 热重载开发模式 (推荐)
npm run dev:interactive

# CLI开发模式
npm run cli:dev
```

### 🐳 Docker 部署

```bash
# 生产环境
docker-compose up -d

# 开发环境 (支持热重载)
docker-compose -f docker-compose.dev.yml up

# 查看日志
docker-compose logs -f
```

## 📖 使用方法

### 🚀 快速开始（推荐）

```bash
# 交互式模式 - 最简单的方式
npm run cli interactive

# 或直接运行示例
npm run cli example

# 处理自己的小说文件
npm run cli process ./my-novel.txt
```

### 💻 编程接口

```typescript
import { NovelToAnimationWorkflow } from './src/index';

const workflow = new NovelToAnimationWorkflow();
await workflow.initialize();

const executionId = await workflow.processNovel(novelText, options);
const result = await workflow.waitForCompletion(executionId);
```

### 自定义配置

可以通过修改 `config/agents-config.yaml` 来自定义：

- Agent参数配置
- 工作流步骤
- 数据映射规则
- 错误处理策略

## 🔧 配置说明

### Agent配置

每个Agent都可以独立配置：

```yaml
agents:
  text-analysis-agent:
    id: "text_analysis_01"
    name: "小说文本分析专家"
    role: "text_analyzer"
    capabilities:
      - "plot_structure_analysis"
      - "character_analysis"
    config:
      modelProvider: "openai"
      modelName: "gpt-4"
      temperature: 0.7
      maxTokens: 4000
```

### 工作流配置

定义处理步骤和依赖关系：

```yaml
workflows:
  novel-to-animation:
    steps:
      - id: "step_1"
        name: "小说文本分析"
        agentId: "text_analysis_01"
        inputMapping:
          novelText: "input.novelText"
        outputMapping:
          plotStructure: "analysis.plotStructure"
        timeout: 600000
```

## 🧪 测试

```bash
# 运行所有测试
npm test

# 监视模式
npm run test:watch

# 代码检查
npm run lint

# 代码格式化
npm run format
```

## 📁 项目结构

```
novel-to-animation-workflow/
├── src/
│   ├── core/                    # 核心框架
│   │   ├── base-agent.ts       # Agent基类
│   │   └── workflow-orchestrator.ts # 工作流编排器
│   ├── agents/                  # 各个Agent实现
│   │   ├── text-analysis/
│   │   ├── content-revision/
│   │   ├── dialogue-extraction/
│   │   ├── scene-generation/
│   │   └── summary/
│   └── index.ts                # 主入口
├── config/
│   └── agents-config.yaml      # 配置文件
├── tests/                      # 测试文件
├── docs/                       # 文档
├── data/                       # 数据目录
│   ├── input/                  # 输入数据
│   └── output/                 # 输出结果
└── dist/                       # 编译输出
```

## 🔌 扩展性

### 添加新的Agent

1. 继承 `BaseAgent` 类
2. 实现 `processMessage` 和 `execute` 方法
3. 在配置文件中注册Agent
4. 在工作流中添加相应步骤

### 自定义工作流

1. 修改 `config/agents-config.yaml` 中的工作流定义
2. 定义新的步骤和依赖关系
3. 配置输入输出映射

## 🤝 贡献指南

1. Fork 项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 📖 文档

### 🚀 新手入门
- [📚 文档中心](docs/README.md) - 完整文档导航
- [🚀 快速入门指南](docs/QUICK_START.md) - 一分钟上手
- [📖 详细使用指南](docs/USER_GUIDE.md) - 完整功能说明
- [🔧 故障排除指南](docs/TROUBLESHOOTING.md) - 解决常见问题

### 🔥 开发环境
- [🔥 开发环境指南](docs/DEVELOPMENT.md) - 热重载开发和实时更新功能

### 🛠️ 部署运维
- [🏭 生产环境部署](docs/PRODUCTION_DEPLOYMENT.md) - 完整的生产环境部署指南
- [⚙️ 环境配置](docs/ENVIRONMENT_SETUP.md) - 环境变量和配置说明
- [🚀 性能优化](docs/PERFORMANCE_OPTIMIZATION.md) - 不同硬件配置的性能调优
- [📦 部署指南](docs/DEPLOYMENT.md) - 本地、Docker、云平台部署

### 📁 其他资源
- [📁 示例文件](examples/) - 测试用的小说样本

### 🌐 GitHub上传指南
- [📦 手动GitHub上传完整指南](MANUAL_GITHUB_UPLOAD_GUIDE.md) - 详细的上传步骤说明

## 🆘 支持

如果您遇到问题或有疑问，请：

1. 📚 查看 [文档中心](docs/README.md) 选择合适的指南
2. 🚀 参考 [快速入门指南](docs/QUICK_START.md)
3. 📖 阅读 [详细使用指南](docs/USER_GUIDE.md)
4. 🔧 查看 [故障排除指南](docs/TROUBLESHOOTING.md)
5. 💻 运行 `npm run cli status` 检查系统状态
6. 🎯 尝试 `npm run cli example` 确认环境正常

## 🔄 版本历史

- **v1.0.0** - 初始版本
  - 实现基础的多Agent协作框架
  - 支持完整的小说到动画转换流程
  - 提供灵活的配置系统

---

**注意**: 这是一个演示项目，实际使用时需要配置相应的AI服务API密钥和服务地址。