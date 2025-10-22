import { WorkflowOrchestrator, WorkflowDefinition, WorkflowStatus } from '../../../src/core/workflow-orchestrator';
import { BaseAgent, AgentConfig, AgentMessage } from '../../../src/core/base-agent';

// 创建测试用的Mock Agent
class MockAgent extends BaseAgent {
  private mockResponse: any;

  constructor(config: AgentConfig, mockResponse: any = {}) {
    super(config);
    this.mockResponse = mockResponse;
  }

  protected processMessage(message: AgentMessage): void {
    // 简单的消息处理逻辑
    this.logger.info(`Processing message: ${message.type}`);
  }

  public async execute(input: any): Promise<any> {
    // 模拟异步执行
    await new Promise(resolve => setTimeout(resolve, 100));
    return this.mockResponse;
  }
}

describe('WorkflowOrchestrator', () => {
  let orchestrator: WorkflowOrchestrator;
  let mockAgent1: MockAgent;
  let mockAgent2: MockAgent;

  beforeEach(() => {
    orchestrator = new WorkflowOrchestrator();
    
    const agentConfig1: AgentConfig = {
      id: 'agent1',
      name: 'Test Agent 1',
      role: 'tester',
      capabilities: ['testing']
    };
    
    const agentConfig2: AgentConfig = {
      id: 'agent2',
      name: 'Test Agent 2',
      role: 'tester',
      capabilities: ['testing']
    };

    mockAgent1 = new MockAgent(agentConfig1, { result: 'agent1_result' });
    mockAgent2 = new MockAgent(agentConfig2, { result: 'agent2_result' });
  });

  afterEach(() => {
    orchestrator.unregisterAgent('agent1');
    orchestrator.unregisterAgent('agent2');
  });

  describe('Agent Registration', () => {
    test('should register agents correctly', () => {
      orchestrator.registerAgent(mockAgent1);
      orchestrator.registerAgent(mockAgent2);

      const agents = orchestrator.getAgents();
      expect(agents).toHaveLength(2);
      expect(agents[0]).toBeValidAgent();
      expect(agents[1]).toBeValidAgent();
    });

    test('should unregister agents correctly', () => {
      orchestrator.registerAgent(mockAgent1);
      expect(orchestrator.getAgents()).toHaveLength(1);

      orchestrator.unregisterAgent('agent1');
      expect(orchestrator.getAgents()).toHaveLength(0);
    });
  });

  describe('Workflow Definition', () => {
    test('should define workflow correctly', () => {
      const workflow: WorkflowDefinition = {
        id: 'test-workflow',
        name: 'Test Workflow',
        description: 'A test workflow',
        steps: [
          {
            id: 'step1',
            name: 'Step 1',
            agentId: 'agent1',
            inputMapping: { input: 'data.input' },
            outputMapping: { output: 'result.output' }
          }
        ]
      };

      orchestrator.defineWorkflow(workflow);
      const workflows = orchestrator.getWorkflows();
      
      expect(workflows).toHaveLength(1);
      expect(workflows[0]).toBeValidWorkflow();
    });
  });

  describe('Workflow Execution', () => {
    beforeEach(() => {
      orchestrator.registerAgent(mockAgent1);
      orchestrator.registerAgent(mockAgent2);

      const workflow: WorkflowDefinition = {
        id: 'simple-workflow',
        name: 'Simple Test Workflow',
        description: 'A simple workflow for testing',
        steps: [
          {
            id: 'step1',
            name: 'First Step',
            agentId: 'agent1',
            inputMapping: { testData: 'input.data' },
            outputMapping: { step1Result: 'output.result' }
          },
          {
            id: 'step2',
            name: 'Second Step',
            agentId: 'agent2',
            dependencies: ['step1'],
            inputMapping: { previousResult: 'step1Result' },
            outputMapping: { finalResult: 'output.result' }
          }
        ]
      };

      orchestrator.defineWorkflow(workflow);
    });

    test('should execute workflow successfully', async () => {
      const initialData = {
        data: 'test input'
      };

      const executionId = await orchestrator.executeWorkflow('simple-workflow', initialData);
      expect(executionId).toBeDefined();

      // 等待执行完成
      await new Promise(resolve => setTimeout(resolve, 500));

      const execution = orchestrator.getExecution(executionId);
      expect(execution).toBeDefined();
      expect(execution!.status).toBe(WorkflowStatus.COMPLETED);
      expect(execution!.data.step1Result).toEqual({ result: 'agent1_result' });
      expect(execution!.data.finalResult).toEqual({ result: 'agent2_result' });
    });

    test('should handle workflow failures gracefully', async () => {
      // 创建一个会失败的Agent
      const failingAgent = new MockAgent({
        id: 'failing-agent',
        name: 'Failing Agent',
        role: 'failer',
        capabilities: ['failing']
      });

      failingAgent.execute = jest.fn().mockRejectedValue(new Error('Test failure'));

      orchestrator.registerAgent(failingAgent);

      const failingWorkflow: WorkflowDefinition = {
        id: 'failing-workflow',
        name: 'Failing Workflow',
        description: 'A workflow that fails',
        steps: [
          {
            id: 'fail-step',
            name: 'Failing Step',
            agentId: 'failing-agent'
          }
        ]
      };

      orchestrator.defineWorkflow(failingWorkflow);

      const executionId = await orchestrator.executeWorkflow('failing-workflow');
      
      // 等待执行完成
      await new Promise(resolve => setTimeout(resolve, 500));

      const execution = orchestrator.getExecution(executionId);
      expect(execution).toBeDefined();
      expect(execution!.status).toBe(WorkflowStatus.FAILED);
      expect(execution!.errors).toHaveLength(1);
      expect(execution!.errors[0].error).toContain('Test failure');

      orchestrator.unregisterAgent('failing-agent');
    });

    test('should respect step dependencies', async () => {
      const workflowWithComplexDeps: WorkflowDefinition = {
        id: 'complex-deps-workflow',
        name: 'Complex Dependencies Workflow',
        description: 'Workflow with complex step dependencies',
        steps: [
          {
            id: 'independent-step',
            name: 'Independent Step',
            agentId: 'agent1'
          },
          {
            id: 'dependent-step',
            name: 'Dependent Step',
            agentId: 'agent2',
            dependencies: ['independent-step']
          }
        ]
      };

      orchestrator.defineWorkflow(workflowWithComplexDeps);

      const executionId = await orchestrator.executeWorkflow('complex-deps-workflow');
      
      // 等待执行完成
      await new Promise(resolve => setTimeout(resolve, 500));

      const execution = orchestrator.getExecution(executionId);
      expect(execution).toBeDefined();
      expect(execution!.status).toBe(WorkflowStatus.COMPLETED);
    });
  });

  describe('Message Routing', () => {
    test('should route direct messages correctly', () => {
      orchestrator.registerAgent(mockAgent1);
      orchestrator.registerAgent(mockAgent2);

      const messageSpy = jest.spyOn(mockAgent2, 'receiveMessage');

      const testMessage: AgentMessage = {
        id: 'test-msg',
        sender: 'agent1',
        receiver: 'agent2',
        type: 'request',
        payload: { test: 'data' },
        timestamp: new Date()
      };

      mockAgent1.sendMessage('agent2', 'request', { test: 'data' });

      // 由于我们使用了事件发射器，消息应该被路由
      expect(messageSpy).toHaveBeenCalled();
    });

    test('should broadcast messages to all agents except sender', () => {
      orchestrator.registerAgent(mockAgent1);
      orchestrator.registerAgent(mockAgent2);

      const spy1 = jest.spyOn(mockAgent1, 'receiveMessage');
      const spy2 = jest.spyOn(mockAgent2, 'receiveMessage');

      mockAgent1.sendMessage('broadcast', 'notification', { broadcast: 'test' });

      // 只有agent2应该收到广播消息
      expect(spy1).not.toHaveBeenCalled();
      expect(spy2).toHaveBeenCalled();
    });
  });
});