#!/usr/bin/env node

import * as fs from 'fs-extra';
import * as path from 'path';
import { Command } from 'commander';
import * as inquirer from 'inquirer';
import chalk from 'chalk';
import { NovelToAnimationWorkflow } from './index';

const program = new Command();

program
  .name('novel-to-animation')
  .description('小说到动画制作素材多Agent协作工作流')
  .version('1.0.0');

// 交互式模式
program
  .command('interactive')
  .alias('i')
  .description('启动交互式模式')
  .action(async () => {
    console.log(chalk.blue.bold('🎬 欢迎使用小说到动画制作工作流！'));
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
        }
      ]);

      await processNovel(answers);

    } catch (error) {
      console.error(chalk.red('❌ 交互过程出错:'), error instanceof Error ? error.message : String(error));
      process.exit(1);
    }
  });

// 直接处理文件
program
  .command('process <file>')
  .alias('p')
  .description('处理指定的小说文件')
  .option('-s, --style <style>', '视觉风格 (anime|realistic|stylized)', 'anime')
  .option('-d, --duration <minutes>', '目标时长 (分钟)', '30')
  .option('-l, --level <level>', '分析级别 (basic|comprehensive|deep)', 'comprehensive')
  .option('-f, --format <format>', '对话格式 (cinematic|tv_series|theater)', 'cinematic')
  .option('-o, --output <dir>', '输出目录', './output')
  .action(async (file, options) => {
    if (!fs.existsSync(file)) {
      console.error(chalk.red('❌ 文件不存在:'), file);
      process.exit(1);
    }

    const config = {
      novelFile: file,
      visualStyle: options.style,
      targetDuration: parseInt(options.duration),
      detailLevel: options.level,
      focusAreas: ['plot', 'characters', 'scenes', 'emotion'],
      dialogueFormat: options.format,
      outputDir: options.output
    };

    await processNovel(config);
  });

// 显示示例
program
  .command('example')
  .alias('e')
  .description('运行内置示例')
  .action(async () => {
    console.log(chalk.blue.bold('🚀 运行内置示例...\n'));

    const sampleText = `
在一个遥远的王国里，住着一位勇敢的年轻骑士艾登。他有着金色的头发和坚定的眼神，
从小就梦想着成为传说中的英雄。

"我一定要找到那把失落的光明之剑，"艾登对着自己的白马说道，"为了保护我们的家园。"

清晨的第一缕阳光洒在城堡的石墙上，艾登背起行囊，踏上了寻找神剑的旅程。
路上，他遇到了神秘的女法师莉娜，她似乎知道关于光明之剑的秘密。

年轻人，你真的准备好面对前方的挑战了吗？"莉娜问道，她的眼中闪烁着智慧的光芒。

艾登毫不犹豫地点头："为了王国的和平，我愿意付出一切。"

就这样，两人结伴同行，向着未知的冒险前进...
    `.trim();

    const config = {
      novelText: sampleText,
      visualStyle: 'anime',
      targetDuration: 30,
      detailLevel: 'comprehensive',
      focusAreas: ['plot', 'characters', 'scenes', 'emotion'],
      dialogueFormat: 'cinematic',
      outputDir: './output'
    };

    await processNovel(config);
  });

// 显示状态
program
  .command('status')
  .alias('st')
  .description('显示工作流状态')
  .action(() => {
    console.log(chalk.blue.bold('📊 工作流状态\n'));
    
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

// 处理小说的核心函数
async function processNovel(config: any) {
  console.log(chalk.blue.bold('🎬 开始处理小说...\n'));

  let novelText = '';
  
  // 读取小说内容
  if (config.novelFile) {
    console.log(chalk.cyan('📖 正在读取小说文件...'));
    novelText = await fs.readFile(config.novelFile, 'utf8');
    console.log(chalk.green(`✅ 成功读取文件: ${config.novelFile}`));
  } else if (config.novelText) {
    novelText = config.novelText;
    console.log(chalk.cyan('📝 使用内置示例文本'));
  }

  console.log(chalk.gray(`📊 文本长度: ${novelText.length} 字符\n`));

  try {
    // 初始化工作流
    console.log(chalk.cyan('⚙️  正在初始化工作流...'));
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
    const outputDir = config.outputDir || './output';
    await fs.ensureDir(outputDir);
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const outputFile = path.join(outputDir, `animation-materials-${timestamp}.json`);
    
    await fs.writeFile(outputFile, JSON.stringify(result.data, null, 2), 'utf8');
    
    console.log(chalk.blue.bold('📁 输出文件:'));
    console.log(chalk.cyan(`   ${outputFile}\n`));

    // 显示结果摘要
    if (result.data) {
      console.log(chalk.blue.bold('📊 结果摘要:'));
      
      if (result.data.analysis) {
        console.log(chalk.cyan('📖 文本分析:'));
        console.log(`   • 识别人物: ${result.data.analysis.characters?.length || 0} 个`);
        console.log(`   • 识别场景: ${result.data.analysis.scenes?.length || 0} 个`);
        console.log(`   • 情节阶段: ${Object.keys(result.data.analysis.plotStructure || {}).length} 个`);
      }
      
      if (result.data.dialogue) {
        console.log(chalk.cyan('💬 配音台词:'));
        console.log(`   • 对话行数: ${result.data.dialogue.lines?.length || 0} 行`);
        console.log(`   • 参与角色: ${result.data.dialogue.characters?.length || 0} 个`);
      }
      
      if (result.data.scenes) {
        console.log(chalk.cyan('🎨 场景提示词:'));
        console.log(`   • 生成场景: ${result.data.scenes.prompts?.length || 0} 个`);
      }
      
      if (result.data.summary) {
        console.log(chalk.cyan('📋 总结报告:'));
        console.log(`   • 改进建议: ${result.data.summary.improvements?.length || 0} 条`);
        console.log(`   • 人物记录: ${result.data.summary.characterDatabase?.length || 0} 个`);
      }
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