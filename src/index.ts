import * as fs from 'fs-extra';
import * as path from 'path';
import * as yaml from 'yaml';
import { WorkflowOrchestrator, WorkflowDefinition } from './core/workflow-orchestrator';
import { BaseAgent, AgentConfig } from './core/base-agent';
import { NovelTextAnalysisAgent } from './agents/text-analysis/text-analysis-agent';
import { ContentRevisionAgent } from './agents/content-revision/content-revision-agent';
import { DialogueExtractionAgent } from './agents/dialogue-extraction/dialogue-extraction-agent';
import { SceneGenerationAgent } from './agents/scene-generation/scene-generation-agent';
import { SummaryAgent } from './agents/summary/summary-agent';

export interface AppConfig {
  global: {
    logLevel: string;
    maxRetries: number;
    defaultTimeout: number;
  };
  agents: Record<string, any>;
  workflows: Record<string, any>;
  dataTemplates: Record<string, any>;
  errorHandling: Record<string, any>;
}

export class NovelToAnimationWorkflow {
  private orchestrator: WorkflowOrchestrator;
  private config: AppConfig;
  private agents: Map<string, BaseAgent> = new Map();

  constructor(configPath?: string) {
    this.orchestrator = new WorkflowOrchestrator();
    this.config = this.loadConfig(configPath);
  }

  private loadConfig(configPath?: string): AppConfig {
    const defaultConfigPath = path.join(__dirname, '../config/agents-config.yaml');
    const configFile = configPath || defaultConfigPath;
    
    try {
      const configContent = fs.readFileSync(configFile, 'utf8');
      return yaml.parse(configContent);
    } catch (error) {
      console.error(`Failed to load config from ${configFile}:`, error);
      throw new Error('Configuration loading failed');
    }
  }

  public async initialize(): Promise<void> {
    console.log('Initializing Novel to Animation Workflow...');
    
    // 初始化所有Agent
    await this.initializeAgents();
    
    // 注册工作流
    this.registerWorkflows();
    
    console.log('Workflow initialized successfully!');
  }

  private async initializeAgents(): Promise<void> {
    const agentConfigs = this.config.agents;
    
    // 创建并注册小说文本分析Agent
    const textAnalysisAgent = new NovelTextAnalysisAgent(agentConfigs['text-analysis-agent']);
    this.agents.set(textAnalysisAgent.getId(), textAnalysisAgent);
    this.orchestrator.registerAgent(textAnalysisAgent);
    
    // 创建并注册内容校正Agent
    const contentRevisionAgent = new ContentRevisionAgent(agentConfigs['content-revision-agent']);
    this.agents.set(contentRevisionAgent.getId(), contentRevisionAgent);
    this.orchestrator.registerAgent(contentRevisionAgent);
    
    // 创建并注册配音台词提取Agent
    const dialogueExtractionAgent = new DialogueExtractionAgent(agentConfigs['dialogue-extraction-agent']);
    this.agents.set(dialogueExtractionAgent.getId(), dialogueExtractionAgent);
    this.orchestrator.registerAgent(dialogueExtractionAgent);
    
    // 创建并注册场景提示词生成Agent
    const sceneGenerationAgent = new SceneGenerationAgent(agentConfigs['scene-generation-agent']);
    this.agents.set(sceneGenerationAgent.getId(), sceneGenerationAgent);
    this.orchestrator.registerAgent(sceneGenerationAgent);
    
    // 创建并注册总结记录Agent
    const summaryAgent = new SummaryAgent(agentConfigs['summary-agent']);
    this.agents.set(summaryAgent.getId(), summaryAgent);
    this.orchestrator.registerAgent(summaryAgent);
    
    console.log(`Initialized ${this.agents.size} agents`);
  }

  private registerWorkflows(): void {
    const workflowConfig = this.config.workflows['novel-to-animation'];
    
    const workflow: WorkflowDefinition = {
      id: workflowConfig.id,
      name: workflowConfig.name,
      description: workflowConfig.description,
      steps: workflowConfig.steps
    };
    
    this.orchestrator.defineWorkflow(workflow);
    console.log(`Registered workflow: ${workflow.name}`);
  }

  public async processNovel(novelText: string, options: any = {}): Promise<string> {
    console.log('Starting novel processing...');
    console.log('Original novelText length:', novelText.length);
    console.log('Options:', JSON.stringify(options, null, 2));
    
    // 准备输入数据 - 按照配置文件的映射要求，将数据包装在input对象中
    const inputData = {
      input: {
        ...this.config.dataTemplates.inputTemplate,
        novelText,
        ...options
      }
    };
    
    console.log('Prepared inputData:', JSON.stringify(inputData, null, 2));
    
    // 执行工作流
    const executionId = await this.orchestrator.executeWorkflow('novel_to_animation_v1', inputData);
    
    console.log(`Workflow execution started with ID: ${executionId}`);
    return executionId;
  }

  public getExecutionStatus(executionId: string) {
    return this.orchestrator.getExecution(executionId);
  }

  public async waitForCompletion(executionId: string, pollInterval: number = 5000): Promise<any> {
    return new Promise((resolve, reject) => {
      const checkStatus = () => {
        const execution = this.orchestrator.getExecution(executionId);
        
        if (!execution) {
          reject(new Error(`Execution not found: ${executionId}`));
          return;
        }
        
        switch (execution.status) {
          case 'completed':
            resolve(execution);
            break;
          case 'failed':
          case 'cancelled':
            reject(new Error(`Execution ${execution.status}: ${JSON.stringify(execution.errors)}`));
            break;
          default:
            setTimeout(checkStatus, pollInterval);
        }
      };
      
      checkStatus();
    });
  }

  public getConfig(): AppConfig {
    return this.config;
  }

  public getAgents(): BaseAgent[] {
    return this.orchestrator.getAgents();
  }

  public getWorkflows() {
    return this.orchestrator.getWorkflows();
  }
}

// 主函数 - 用于直接运行
async function main() {
  try {
    const workflow = new NovelToAnimationWorkflow();
    await workflow.initialize();
    
    // 示例用法
    const sampleNovelText = `
    在一个遥远的王国里，住着一位勇敢的年轻骑士。他踏上了寻找传说中的神剑的旅程。
    "我一定要找到那把剑，"他对着自己的马儿说道，"为了保护我们的家园。"
    路上，他遇到了各种挑战和朋友...
    `;
    
    console.log('Processing sample novel...');
    const executionId = await workflow.processNovel(sampleNovelText, {
      analysisRequirements: {
        detailLevel: 'comprehensive',
        focusAreas: ['plot', 'characters', 'scenes']
      },
      revisionRequirements: {
        targetDuration: 30, // 分钟
        style: 'adventure'
      },
      dialogueFormat: 'cinematic',
      visualStyle: 'anime'
    });
    
    console.log('Waiting for completion...');
    const result = await workflow.waitForCompletion(executionId);
    
    console.log('Processing completed!');
    console.log('Final result:', result.data);
    
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

// 如果直接运行此文件，则执行主函数
if (require.main === module) {
  main();
}

export default NovelToAnimationWorkflow;