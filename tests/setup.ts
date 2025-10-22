// Jest测试环境设置文件
import 'jest';

// 设置测试超时时间
// @ts-ignore
jest.setTimeout(30000);

// 模拟环境变量
process.env.NODE_ENV = 'test';
process.env.LOG_LEVEL = 'error';

// 全局测试工具函数
declare global {
  namespace jest {
    interface Matchers<R> {
      toBeValidAgent(): R;
      toBeValidWorkflow(): R;
    }
  }
}

// 自定义匹配器
// @ts-ignore
expect.extend({
  toBeValidAgent(received: any) {
    const pass = received && 
                 typeof received.getId === 'function' &&
                 typeof received.getName === 'function' &&
                 typeof received.getRole === 'function' &&
                 typeof received.getCapabilities === 'function' &&
                 typeof received.execute === 'function';

    return {
      message: () =>
        pass
          ? `expected ${received} not to be a valid agent`
          : `expected ${received} to be a valid agent`,
      pass,
    };
  },

  toBeValidWorkflow(received: any) {
    const pass = received &&
                 typeof received.id === 'string' &&
                 typeof received.name === 'string' &&
                 typeof received.description === 'string' &&
                 Array.isArray(received.steps);

    return {
      message: () =>
        pass
          ? `expected ${received} not to be a valid workflow`
          : `expected ${received} to be a valid workflow`,
      pass,
    };
  },
});