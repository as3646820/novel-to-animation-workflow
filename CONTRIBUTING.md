# 贡献指南

感谢您对小说到动画制作工作流系统的关注！我们欢迎各种形式的贡献。

## 🤝 如何贡献

### 报告问题
- 使用 [Bug Report](../../.github/ISSUE_TEMPLATE/bug_report.md) 模板报告bug
- 在报告中提供尽可能详细的信息
- 包含重现步骤和环境信息

### 提出功能建议
- 使用 [Feature Request](../../.github/ISSUE_TEMPLATE/feature_request.md) 模板
- 详细描述功能需求和用例
- 说明为什么这个功能有价值

### 提问
- 使用 [Question](../../.github/ISSUE_TEMPLATE/question.md) 模板
- 先查看文档和已有issues
- 提供足够的上下文信息

## 🛠️ 开发贡献

### 环境准备
1. Fork 本仓库
2. 克隆您的fork到本地
3. 安装依赖：`npm install`
4. 启动开发环境：`npm run dev:interactive`

### 代码规范
- 使用 TypeScript 进行开发
- 遵循 ESLint 和 Prettier 配置
- 编写清晰的注释和文档
- 保持代码简洁和可维护

### 提交流程
1. 从 main 分支创建新的功能分支
2. 进行开发和测试
3. 确保所有测试通过：`npm test`
4. 提交代码并推送到您的fork
5. 创建 Pull Request

### 分支命名规范
- `feature/功能名称` - 新功能
- `fix/问题描述` - bug修复
- `docs/文档类型` - 文档更新
- `refactor/重构内容` - 代码重构

## 📝 提交信息规范

使用语义化的提交信息：
- `feat:` 新功能
- `fix:` bug修复
- `docs:` 文档更新
- `style:` 代码格式调整
- `refactor:` 代码重构
- `test:` 测试相关
- `chore:` 构建过程或辅助工具的变动

示例：
```
feat: 添加批量处理功能
fix: 修复CLI参数解析错误
docs: 更新API文档
```

## 🧪 测试

### 运行测试
```bash
# 运行所有测试
npm test

# 运行特定测试文件
npm test -- tests/basic.test.ts

# 运行测试并生成覆盖率报告
npm run test:coverage
```

### 编写测试
- 为新功能编写单元测试
- 确保测试覆盖边界情况
- 使用清晰的测试描述

## 📚 文档

### 文档类型
- **README.md**: 项目概述和快速开始
- **docs/**: 详细文档
  - USER_GUIDE.md: 用户指南
  - DEVELOPMENT.md: 开发指南
  - TROUBLESHOOTING.md: 故障排除
  - API.md: API文档

### 文档更新
- 新功能需要更新相关文档
- 保持文档与代码同步
- 使用清晰的语言和示例

## 🔍 代码审查

### 审查要点
- 代码质量和规范性
- 功能实现的正确性
- 测试覆盖度
- 文档完整性
- 性能影响

### 审查流程
1. 自动化检查通过
2. 至少一位维护者审查
3. 解决所有审查意见
4. 合并到主分支

## 🏷️ 发布流程

### 版本号规范
遵循语义化版本控制 (SemVer)：
- `MAJOR.MINOR.PATCH`
- 主版本号：不兼容的API修改
- 次版本号：向下兼容的功能性新增
- 修订号：向下兼容的问题修正

### 发布步骤
1. 更新版本号
2. 更新 CHANGELOG.md
3. 创建 Git 标签
4. 发布到 npm (如果适用)

## 🎯 贡献者认可

我们重视每一位贡献者的努力：
- 在 README 中列出贡献者
- 在发布说明中感谢贡献者
- 维护贡献者统计

## 📞 联系方式

如有疑问，请通过以下方式联系：
- 创建 GitHub Issue
- 发送邮件至项目维护者
- 加入开发者讨论群

## 📋 许可证

通过贡献代码，您同意您的贡献将在 [MIT License](LICENSE) 下授权。

---

再次感谢您的贡献！🎉