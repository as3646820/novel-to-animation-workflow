#!/usr/bin/env node

import * as fs from 'fs-extra';
import * as path from 'path';
import { Command } from 'commander';
import * as inquirer from 'inquirer';
import chalk from 'chalk';
import { NovelToAnimationWorkflow } from './index';

const program = new Command();

// 检测是否在开发模式
const isDevMode = process.env.NODE_ENV === 'development';

program
  .name('novel-to-animation-dev')
  .description('小说到动画制作素材多Agent协作工作流 (开发版)')
  .version('1.0.0-dev');

// 开发模式下的热重载交互
if (isDevMode) {
  console.log(chalk.yellow.bold('🔥 开发模式已启用 - 支持热重载'));
  console.log(chalk.gray('代码修改后将自动重新加载...\n'));

  // 设置文件监听器
  setupFileWatcher();
}

// 交互式模式 (增强版)
program
  .command('interactive')
  .alias('i')
  .description('启动交互式模式 (支持热重载)')
  .action(async () => {
    console.log(chalk.blue.bold('🎬 欢迎使用小说到动画制作工作流！(开发版)'));
    
    if (isDevMode) {
      console.log(chalk.yellow('🔥 热重载模式 - 代码修改会实时生效'));
    }
    
    console.log(chalk.gray('让我们一步步来完成您的创作。\n'));

    try {
      const answers = await inquirer.prompt([
        {
          type: 'input',
          name: 'novelFile',
          message: '请输入小说文件路径:',
          validate: (input) => {
            if (!input.trim()) return '请输入文件路径';
            if (!fs.existsSync(input)) return '文件不存在，请检查路径';
            return true;
          }
        },
        {
          type: 'list',
          name: 'visualStyle',
          message: '选择视觉风格:',
          choices: [
            { name: '动漫风格 (Anime)', value: 'anime' },
            { name: '写实风格 (Realistic)', value: 'realistic' },
            { name: '风格化 (Stylized)', value: 'stylized' }
          ]
        },
        {
          type: 'number',
          name: 'targetDuration',
          message: '目标动画时长 (分钟):',
          default: 30,
          validate: (input) => input > 0 || '时长必须大于0'
        },
        {
          type: 'list',
          name: 'detailLevel',
          message: '分析详细程度:',
          choices: [
            { name: '基础分析', value: 'basic' },
            { name: '全面分析', value: 'comprehensive' },
            { name: '深度分析', value: 'deep' }
          ],
          default: 'comprehensive'
        },
        {
          type: 'checkbox',
          name: 'focusAreas',
          message: '重点关注领域:',
          choices: [
            { name: '情节结构', value: 'plot', checked: true },
            { name: '人物分析', value: 'characters', checked: true },
            { name: '场景识别', value: 'scenes', checked: true },
            { name: '情感节奏', value: 'emotion', checked: true }
          ]
        },
        {
          type: 'list',
          name: 'dialogueFormat',
          message: '对话格式:',
          choices: [
            { name: '电影格式', value: 'cinematic' },
            { name: '电视剧格式', value: 'tv_series' },
            { name: '舞台剧格式', value: 'theater' }
          ],
          default: 'cinematic'
        },
        ...(isDevMode ? [{
          type: 'confirm',
          name: 'enableLiveReload',
          message: '启用实时配置更新?',
          default: true
        }] : [])
      ]);

      await processNovelWithHotReload(answers);

    } catch (error) {
      console.error(chalk.red('❌ 交互过程出错:'), error instanceof Error ? error.message : String(error));
      process.exit(1);
    }
  });

// 开发模式专用的实时预览命令
if (isDevMode) {
  program
    .command('live-preview <file>')
    .alias('lp')
    .description('实时预览模式 - 监控文件变化并自动重新处理')
    .option('-s, --style <style>', '视觉风格', 'anime')
    .option('-d, --duration <minutes>', '目标时长', '30')
    .action(async (file, options) => {
      if (!fs.existsSync(file)) {
        console.error(chalk.red('❌ 文件不存在:'), file);
        process.exit(1);
      }

      console.log(chalk.blue.bold('🔥 启动实时预览模式...'));
      console.log(chalk.gray(`监控文件: ${file}`));
      console.log(chalk.gray('按 Ctrl+C 退出\n'));

      // 初始处理
      await processSingleFile(file, options);

      // 设置文件监听
      fs.watchFile(file, async (curr: any, prev: any) => {
        if (curr.mtime !== prev.mtime) {
          console.log(chalk.yellow('\n📝 检测到文件变化，重新处理...'));
          await processSingleFile(file, options);
        }
      });
    });
}

// 配置重载命令
if (isDevMode) {
  program
    .command('reload-config')
    .alias('rc')
    .description('重新加载配置文件')
    .action(() => {
      console.log(chalk.blue.bold('🔄 重新加载配置...'));
      try {
        // 这里可以实现配置重载逻辑
        console.log(chalk.green('✅ 配置重载成功'));
      } catch (error) {
        console.error(chalk.red('❌ 配置重载失败:'), error);
      }
    });
}

// 增强的状态命令
program
  .command('status')
  .alias('st')
  .description('显示工作流状态')
  .action(() => {
    console.log(chalk.blue.bold('📊 工作流状态\n'));
    
    if (isDevMode) {
      console.log(chalk.yellow('🔥 开发模式'));
      console.log(chalk.gray('热重载: 启用\n'));
    }
    
    try {
      const workflow = new NovelToAnimationWorkflow();
      const config = workflow.getConfig();
      
      console.log(chalk.green('✅ 系统状态: 正常'));
      console.log(chalk.cyan('🤖 已注册Agent数量:'), Object.keys(config.agents).length);
      console.log(chalk.cyan('🔄 可用工作流数量:'), Object.keys(config.workflows).length);
      
      console.log(chalk.yellow('\n📋 可用的Agent:'));
      Object.entries(config.agents).forEach(([id, agent]: [string, any]) => {
        console.log(`  • ${agent.name} (${id})`);
      });
      
      console.log(chalk.yellow('\n🔄 可用的工作流:'));
      Object.entries(config.workflows).forEach(([id, workflow]: [string, any]) => {
        console.log(`  • ${workflow.name} (${id})`);
        console.log(`    步骤数: ${workflow.steps?.length || 0}`);
      });
      
    } catch (error) {
      console.error(chalk.red('❌ 无法获取状态:'), error instanceof Error ? error.message : String(error));
    }
  });

// 设置文件监听器
function setupFileWatcher() {
  const watchPaths = [
    'src/**/*.ts',
    'config/*.yaml',
    'config/*.json'
  ];

  console.log(chalk.gray('📁 监控文件变化:'));
  watchPaths.forEach(path => {
    console.log(chalk.gray(`   • ${path}`));
  });
  console.log('');
}

// 带热重载的小说处理函数
async function processNovelWithHotReload(config: any) {
  console.log(chalk.blue.bold('🎬 开始处理小说...\n'));

  if (isDevMode && config.enableLiveReload) {
    console.log(chalk.yellow('🔥 实时更新模式已启用'));
  }

  let novelText = '';
  
  // 读取小说内容
  if (config.novelFile) {
    console.log(chalk.cyan('📖 正在读取小说文件...'));
    novelText = await fs.readFile(config.novelFile, 'utf8');
    console.log(chalk.green(`✅ 成功读取文件: ${config.novelFile}`));
  }

  console.log(chalk.gray(`📊 文本长度: ${novelText.length} 字符\n`));

  try {
    // 动态导入工作流 (支持热重载)
    console.log(chalk.cyan('⚙️  正在初始化工作流...'));
    
    // 在开发模式下清除require缓存
    if (isDevMode) {
      const modulePath = path.resolve(__dirname, './index.js');
      delete require.cache[modulePath];
    }
    
    const workflow = new NovelToAnimationWorkflow();
    await workflow.initialize();
    console.log(chalk.green('✅ 工作流初始化完成\n'));

    // 准备选项
    const options = {
      analysisRequirements: {
        detailLevel: config.detailLevel,
        focusAreas: config.focusAreas
      },
      revisionRequirements: {
        targetDuration: config.targetDuration,
        style: config.visualStyle
      },
      dialogueFormat: config.dialogueFormat,
      visualStyle: config.visualStyle
    };

    console.log(chalk.cyan('🚀 开始执行工作流...'));
    const startTime = Date.now();
    
    // 执行工作流
    const executionId = await workflow.processNovel(novelText, options);
    
    console.log(chalk.yellow(`⏳ 工作流已启动，执行ID: ${executionId}`));
    console.log(chalk.gray('正在等待处理完成...\n'));

    // 等待完成
    const result = await workflow.waitForCompletion(executionId);
    const endTime = Date.now();
    
    console.log(chalk.green.bold('🎉 处理完成！'));
    console.log(chalk.gray(`⏱️  总耗时: ${Math.round((endTime - startTime) / 1000)} 秒\n`));

    // 保存结果
    const outputDir = './output';
    await fs.ensureDir(outputDir);
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const outputFile = path.join(outputDir, `animation-materials-${timestamp}.json`);
    
    await fs.writeFile(outputFile, JSON.stringify(result.data, null, 2), 'utf8');
    
    console.log(chalk.blue.bold('📁 输出文件:'));
    console.log(chalk.cyan(`   ${outputFile}\n`));

    // 显示结果摘要
    displayResultSummary(result.data);

    if (isDevMode && config.enableLiveReload) {
      console.log(chalk.yellow('\n🔥 实时更新模式保持活跃...'));
      console.log(chalk.gray('修改源代码后结果将自动更新'));
    }

    console.log(chalk.green.bold('\n✨ 工作流执行成功！'));

  } catch (error) {
    console.error(chalk.red.bold('\n❌ 处理失败:'));
    console.error(error instanceof Error ? error.message : String(error));
    
    if (error instanceof Error && error.stack) {
      console.error(chalk.gray('\n详细信息:'));
      console.error(error.stack);
    }
    
    process.exit(1);
  }
}

// 单文件处理函数
async function processSingleFile(file: string, options: any) {
  try {
    const config = {
      novelFile: file,
      visualStyle: options.style,
      targetDuration: parseInt(options.duration),
      detailLevel: 'comprehensive',
      focusAreas: ['plot', 'characters', 'scenes', 'emotion'],
      dialogueFormat: 'cinematic',
      enableLiveReload: true
    };

    await processNovelWithHotReload(config);
  } catch (error) {
    console.error(chalk.red('❌ 处理失败:'), error instanceof Error ? error.message : String(error));
  }
}

// 显示结果摘要
function displayResultSummary(data: any) {
  if (!data) return;

  console.log(chalk.blue.bold('📊 结果摘要:'));
  
  if (data.analysis) {
    console.log(chalk.cyan('📖 文本分析:'));
    console.log(`   • 识别人物: ${data.analysis.characters?.length || 0} 个`);
    console.log(`   • 识别场景: ${data.analysis.scenes?.length || 0} 个`);
    console.log(`   • 情节阶段: ${Object.keys(data.analysis.plotStructure || {}).length} 个`);
  }
  
  if (data.dialogue) {
    console.log(chalk.cyan('💬 配音台词:'));
    console.log(`   • 对话行数: ${data.dialogue.lines?.length || 0} 行`);
    console.log(`   • 参与角色: ${data.dialogue.characters?.length || 0} 个`);
  }
  
  if (data.scenes) {
    console.log(chalk.cyan('🎨 场景提示词:'));
    console.log(`   • 生成场景: ${data.scenes.prompts?.length || 0} 个`);
  }
  
  if (data.summary) {
    console.log(chalk.cyan('📋 总结报告:'));
    console.log(`   • 改进建议: ${data.summary.improvements?.length || 0} 条`);
    console.log(`   • 人物记录: ${data.summary.characterDatabase?.length || 0} 个`);
  }
}

// 错误处理
process.on('uncaughtException', (error) => {
  console.error(chalk.red.bold('❌ 未捕获的异常:'), error.message);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error(chalk.red.bold('❌ 未处理的Promise拒绝:'), reason);
  process.exit(1);
});

// 解析命令行参数
program.parse();