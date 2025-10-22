import { EventEmitter } from 'events';
import { BaseAgent, AgentMessage } from './base-agent';
import winston from 'winston';

export interface WorkflowStep {
  id: string;
  name: string;
  agentId: string;
  inputMapping?: Record<string, string>;
  outputMapping?: Record<string, string>;
  dependencies?: string[];
  retryCount?: number;
  timeout?: number;
}

export interface WorkflowDefinition {
  id: string;
  name: string;
  description: string;
  steps: WorkflowStep[];
}

export enum WorkflowStatus {
  PENDING = 'pending',
  RUNNING = 'running',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled'
}

export interface WorkflowExecution {
  id: string;
  workflowId: string;
  status: WorkflowStatus;
  startTime: Date;
  endTime?: Date;
  currentStep?: string;
  data: Record<string, any>;
  errors: Array<{ step: string; error: string; timestamp: Date }>;
}

export class WorkflowOrchestrator extends EventEmitter {
  private agents: Map<string, BaseAgent> = new Map();
  private workflows: Map<string, WorkflowDefinition> = new Map();
  private executions: Map<string, WorkflowExecution> = new Map();
  private logger: winston.Logger;

  constructor() {
    super();
    this.logger = winston.createLogger({
      level: 'info',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.label({ label: 'WorkflowOrchestrator' }),
        winston.format.printf(({ timestamp, label, level, message }) => {
          return `${timestamp} [${label}] ${level}: ${message}`;
        })
      ),
      transports: [
        new winston.transports.Console()
      ]
    });
  }

  public registerAgent(agent: BaseAgent): void {
    this.agents.set(agent.getId(), agent);
    
    // 监听Agent的消息发送事件
    agent.on('message-sent', (message: AgentMessage) => {
      this.routeMessage(message);
    });

    this.logger.info(`Agent registered: ${agent.getName()} (${agent.getId()})`);
  }

  public unregisterAgent(agentId: string): void {
    const agent = this.agents.get(agentId);
    if (agent) {
      agent.removeAllListeners();
      this.agents.delete(agentId);
      this.logger.info(`Agent unregistered: ${agent.getName()} (${agentId})`);
    }
  }

  public defineWorkflow(workflow: WorkflowDefinition): void {
    this.workflows.set(workflow.id, workflow);
    this.logger.info(`Workflow defined: ${workflow.name} (${workflow.id})`);
  }

  public async executeWorkflow(workflowId: string, initialData: Record<string, any> = {}): Promise<string> {
    this.logger.info('executeWorkflow called with:', JSON.stringify(initialData, null, 2));
    
    const workflow = this.workflows.get(workflowId);
    if (!workflow) {
      throw new Error(`Workflow not found: ${workflowId}`);
    }

    const executionId = `exec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const execution: WorkflowExecution = {
      id: executionId,
      workflowId,
      status: WorkflowStatus.PENDING,
      startTime: new Date(),
      data: { ...initialData },
      errors: []
    };
    
    this.logger.info('Created execution with data:', JSON.stringify(execution.data, null, 2));

    this.executions.set(executionId, execution);
    this.logger.info(`Starting workflow execution: ${executionId}`);

    try {
      execution.status = WorkflowStatus.RUNNING;
      await this.executeSteps(workflow.steps, execution);
      
      execution.status = WorkflowStatus.COMPLETED;
      execution.endTime = new Date();
      
      this.logger.info(`Workflow execution completed: ${executionId}`);
      this.emit('workflow-completed', execution);
      
    } catch (error) {
      execution.status = WorkflowStatus.FAILED;
      execution.endTime = new Date();
      execution.errors.push({
        step: execution.currentStep || 'unknown',
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date()
      });
      
      this.logger.error(`Workflow execution failed: ${executionId}`, error);
      this.emit('workflow-failed', execution);
    }

    return executionId;
  }

  private async executeSteps(steps: WorkflowStep[], execution: WorkflowExecution): Promise<void> {
    const completedSteps = new Set<string>();
    const stepResults = new Map<string, any>();

    for (const step of steps) {
      // 检查依赖
      if (step.dependencies) {
        for (const dep of step.dependencies) {
          if (!completedSteps.has(dep)) {
            throw new Error(`Dependency not satisfied: ${dep} for step ${step.id}`);
          }
        }
      }

      execution.currentStep = step.id;
      this.logger.info(`Executing step: ${step.name} (${step.id})`);

      try {
        const agent = this.agents.get(step.agentId);
        if (!agent) {
          throw new Error(`Agent not found: ${step.agentId}`);
        }

        // 准备输入数据
        this.logger.info(`Preparing input data for step ${step.id}`);
        this.logger.info('Execution data:', JSON.stringify(execution.data, null, 2));
        
        let inputData = execution.data;
        if (step.inputMapping) {
          this.logger.info('Applying input mapping:', JSON.stringify(step.inputMapping, null, 2));
          inputData = this.mapData(execution.data, step.inputMapping);
          this.logger.info('Mapped input data:', JSON.stringify(inputData, null, 2));
        } else {
          this.logger.info('No input mapping defined, using execution data directly');
        }

        // 执行步骤
        const result = await this.executeWithTimeout(
          () => agent.execute(inputData),
          step.timeout || 300000 // 默认5分钟超时
        );

        // 存储结果
        stepResults.set(step.id, result);
        this.logger.info('Raw step result type:', typeof result);
        this.logger.info('Raw step result keys:', result ? Object.keys(result) : 'null');

        // 更新执行数据
        if (step.outputMapping) {
          const mappedData = this.mapData(result, step.outputMapping);
          this.logger.info('Mapped data keys:', Object.keys(mappedData));
          Object.assign(execution.data, mappedData);
        } else {
          this.logger.info('Using direct assignment');
          Object.assign(execution.data, result);
        }

        this.logger.info('Final execution data keys:', Object.keys(execution.data));
        completedSteps.add(step.id);
        this.logger.info(`Step completed: ${step.name} (${step.id})`);

      } catch (error) {
        const retryCount = step.retryCount || 0;
        if (retryCount > 0) {
          this.logger.warn(`Step failed, retrying... (${retryCount} retries left): ${step.name}`, error);
          step.retryCount = retryCount - 1;
          // 重试当前步骤
          await new Promise(resolve => setTimeout(resolve, 1000)); // 等待1秒后重试
          continue;
        } else {
          throw error;
        }
      }
    }
  }

  private async executeWithTimeout<T>(fn: () => Promise<T>, timeoutMs: number): Promise<T> {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error(`Operation timed out after ${timeoutMs}ms`));
      }, timeoutMs);

      fn()
        .then(result => {
          clearTimeout(timer);
          resolve(result);
        })
        .catch(error => {
          clearTimeout(timer);
          reject(error);
        });
    });
  }

  private mapData(source: Record<string, any>, mapping: Record<string, string>): Record<string, any> {
    const result: Record<string, any> = {};
    
    this.logger.info('MapData - Source keys:', Object.keys(source));
    this.logger.info('MapData - Mapping config:', mapping);
    
    for (const [targetKey, sourcePath] of Object.entries(mapping)) {
      const value = this.getNestedValue(source, sourcePath);
      this.logger.info(`MapData - Getting ${sourcePath}:`, value ? 'found' : 'not found');
      if (value !== undefined) {
        this.setNestedValue(result, targetKey, value);
        this.logger.info(`MapData - Set ${targetKey}:`, typeof value);
      }
    }
    
    this.logger.info('MapData - Result keys:', Object.keys(result));
    return result;
  }

  private getNestedValue(obj: Record<string, any>, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  private setNestedValue(obj: Record<string, any>, path: string, value: any): void {
    const keys = path.split('.');
    const lastKey = keys.pop()!;
    
    const target = keys.reduce((current, key) => {
      if (!(key in current)) {
        current[key] = {};
      }
      return current[key];
    }, obj);
    
    target[lastKey] = value;
  }

  private routeMessage(message: AgentMessage): void {
    const receiver = this.agents.get(message.receiver);
    if (receiver) {
      receiver.receiveMessage(message);
    } else if (message.receiver === 'broadcast') {
      // 广播消息给所有Agent
      for (const agent of this.agents.values()) {
        if (agent.getId() !== message.sender) {
          agent.receiveMessage(message);
        }
      }
    } else {
      this.logger.warn(`Message routing failed: receiver not found (${message.receiver})`);
    }
  }

  public getExecution(executionId: string): WorkflowExecution | undefined {
    return this.executions.get(executionId);
  }

  public getAllExecutions(): WorkflowExecution[] {
    return Array.from(this.executions.values());
  }

  public getAgents(): BaseAgent[] {
    return Array.from(this.agents.values());
  }

  public getWorkflows(): WorkflowDefinition[] {
    return Array.from(this.workflows.values());
  }
}