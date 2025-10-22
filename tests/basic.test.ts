// 基础测试文件，验证项目结构和基本功能
import { NovelToAnimationWorkflow } from '../src/index';

describe('Basic Project Structure Tests', () => {
  test('should be able to import main workflow class', () => {
    expect(NovelToAnimationWorkflow).toBeDefined();
  });

  test('should be able to create workflow instance', () => {
    const workflow = new NovelToAnimationWorkflow();
    expect(workflow).toBeInstanceOf(NovelToAnimationWorkflow);
  });

  test('should have basic methods available', () => {
    const workflow = new NovelToAnimationWorkflow();
    expect(typeof workflow.initialize).toBe('function');
    expect(typeof workflow.processNovel).toBe('function');
    expect(typeof workflow.getConfig).toBe('function');
  });

  test('should load configuration correctly', () => {
    const workflow = new NovelToAnimationWorkflow();
    const config = workflow.getConfig();
    
    expect(config).toBeDefined();
    expect(config.global).toBeDefined();
    expect(config.agents).toBeDefined();
    expect(config.workflows).toBeDefined();
  });
});