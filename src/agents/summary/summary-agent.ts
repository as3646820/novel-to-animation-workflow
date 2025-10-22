import { BaseAgent, AgentConfig, AgentMessage } from '../../core/base-agent';

interface CharacterProfile {
  id: string;
  name: string;
  role: 'protagonist' | 'antagonist' | 'supporting' | 'minor';
  personality: {
    traits: string[];
    temperament: string;
    motivations: string[];
    fears: string[];
    strengths: string[];
    weaknesses: string[];
  };
  appearance: {
    physicalFeatures: string[];
    clothing: string[];
    distinctiveMarks: string[];
    ageRange: string;
  };
  relationships: {
    allies: string[];
    enemies: string[];
    neutral: string[];
    family: string[];
  };
  characterArc: {
    initialState: string;
    transformation: string;
    finalState: string;
    keyMoments: string[];
  };
  dialoguePatterns: {
    speechStyle: string;
    vocabulary: string[];
    catchphrases: string[];
    emotionalTriggers: string[];
  };
  narrativeRole: {
    function: string;
    importance: number; // 1-10
    screenTime: string;
    storyContribution: string[];
  };
}

interface StageAnalysis {
  stageName: string;
  stageNumber: number;
  performanceMetrics: {
    accuracy: number; // 1-10
    completeness: number; // 1-10
    efficiency: number; // 1-10
    quality: number; // 1-10
  };
  strengths: string[];
  weaknesses: string[];
  issues: Array<{
    severity: 'low' | 'medium' | 'high' | 'critical';
    description: string;
    impact: string;
    suggestedFix: string;
  }>;
  optimizationOpportunities: string[];
  resourceUtilization: {
    timeSpent: number;
    memoryUsed: string;
    processingComplexity: 'low' | 'medium' | 'high';
  };
}

interface ImprovementRecommendation {
  category: 'process' | 'technology' | 'quality' | 'efficiency' | 'integration';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  title: string;
  description: string;
  rationale: string;
  expectedBenefits: string[];
  implementationSteps: string[];
  estimatedEffort: 'minimal' | 'moderate' | 'significant' | 'major';
  dependencies: string[];
  kpi: string[];
}

interface WorkflowDocumentation {
  executionSummary: {
    totalExecutionTime: number;
    stagesCompleted: number;
    overallSuccessRate: number;
    dataVolumeProcessed: {
      inputSize: number;
      outputSize: number;
      compressionRatio: number;
    };
  };
  stagePerformances: StageAnalysis[];
  dataFlowAnalysis: {
    bottlenecks: string[];
    efficientPaths: string[];
    dataLossPoints: string[];
    transformationAccuracy: number;
  };
  qualityAssurance: {
    validationChecksPassed: number;
    validationChecksFailed: number;
    qualityScore: number; // 1-10
    consistencyIssues: string[];
  };
  lessonsLearned: string[];
  bestPractices: string[];
}

export class SummaryAgent extends BaseAgent {
  constructor(config: any) {
    super(config);
  }

  protected processMessage(message: AgentMessage): void {
    this.logger.info(`Processing message in Summary Agent: ${message.type}`);
  }

  public async execute(input: any): Promise<any> {
    this.logger.info('Executing summary recording');
    
    // 处理不同的输入格式
    const allResults = input.allResults || input;
    const improvementFocus = input.improvementFocus || [];
    
    if (!allResults) {
      throw new Error('Missing required input: allResults');
    }

    try {
      this.logger.info('Starting comprehensive workflow analysis and summary generation');
      
      // 1. 分析工作流程执行情况
      const workflowDoc = this.analyzeWorkflowPerformance(allResults);
      
      // 2. 生成改进建议
      const recommendations = this.generateImprovementRecommendations(workflowDoc, improvementFocus);
      
      // 3. 构建人物数据库
      const characterDatabase = this.buildCharacterDatabase(allResults);
      
      // 4. 生成最终报告
      const finalReport = this.generateFinalReport(workflowDoc, recommendations, characterDatabase);

      const result = {
        finalReport,
        characterDatabase,
        recommendations,
        workflowDocumentation: workflowDoc
      };

      this.logger.info(`Summary recording completed. Generated ${recommendations.length} recommendations and documented ${characterDatabase.length} characters`);
      
      return result;
      
    } catch (error) {
      this.logger.error('Error during summary recording', error);
      throw new Error(`Summary recording failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private analyzeWorkflowPerformance(allResults: any): WorkflowDocumentation {
    this.logger.info('Analyzing workflow performance across all stages');
    
    const startTime = Date.now();
    
    // 分析各个阶段的性能
    const stagePerformances = this.analyzeIndividualStages(allResults);
    
    // 分析数据流
    const dataFlowAnalysis = this.analyzeDataFlow(allResults);
    
    // 质量保证分析
    const qualityAssurance = this.performQualityAssessment(allResults);
    
    // 执行摘要
    const executionSummary = this.generateExecutionSummary(allResults, stagePerformances);
    
    // 经验教训和最佳实践
    const lessonsLearned = this.extractLessonsLearned(stagePerformances, dataFlowAnalysis);
    const bestPractices = this.identifyBestPractices(stagePerformances, qualityAssurance);

    const endTime = Date.now();

    return {
      executionSummary,
      stagePerformances,
      dataFlowAnalysis,
      qualityAssurance,
      lessonsLearned,
      bestPractices
    };
  }

  private analyzeIndividualStages(allResults: any): StageAnalysis[] {
    const stages = [
      { name: '小说文本分析', key: 'plotStructure', number: 1 },
      { name: '内容校正', key: 'revisedScript', number: 2 },
      { name: '配音台词提取', key: 'dialogues', number: 3 },
      { name: '场景提示词生成', key: 'scenePrompts', number: 4 }
    ];

    return stages.map(stage => {
      const stageResult = this.extractStageResult(allResults, stage.key);
      
      return {
        stageName: stage.name,
        stageNumber: stage.number,
        performanceMetrics: this.calculatePerformanceMetrics(stageResult, stage.key),
        strengths: this.identifyStrengths(stageResult, stage.key),
        weaknesses: this.identifyWeaknesses(stageResult, stage.key),
        issues: this.identifyIssues(stageResult, stage.key),
        optimizationOpportunities: this.identifyOptimizationOpportunities(stageResult, stage.key),
        resourceUtilization: this.estimateResourceUtilization(stageResult, stage.key)
      };
    });
  }

  private extractStageResult(allResults: any, key: string): any {
    // 从allResults中提取特定阶段的结果
    if (allResults[key]) {
      return allResults[key];
    }
    
    // 尝试从嵌套结构中提取
    for (const [resultKey, resultValue] of Object.entries(allResults)) {
      if (typeof resultValue === 'object' && resultValue !== null) {
        if (key in resultValue) {
          return (resultValue as Record<string, any>)[key];
        }
      }
    }
    
    return {};
  }

  private calculatePerformanceMetrics(result: any, stageKey: string): StageAnalysis['performanceMetrics'] {
    const metrics = {
      accuracy: this.calculateAccuracy(result, stageKey),
      completeness: this.calculateCompleteness(result, stageKey),
      efficiency: this.calculateEfficiency(result, stageKey),
      quality: this.calculateQuality(result, stageKey)
    };

    this.logger.info(`Performance metrics for ${stageKey}: ${JSON.stringify(metrics)}`);
    
    return metrics;
  }

  private calculateAccuracy(result: any, stageKey: string): number {
    switch (stageKey) {
      case 'plotStructure':
        return result.beginning && result.development && result.climax && result.ending ? 9 : 6;
      case 'revisedScript':
        return result && result.length > 50 ? 8 : 5;
      case 'dialogues':
        return Array.isArray(result) && result.length > 0 ? 8 : 4;
      case 'scenePrompts':
        return Array.isArray(result) && result.length > 0 ? 9 : 5;
      default:
        return 7;
    }
  }

  private calculateCompleteness(result: any, stageKey: string): number {
    if (!result || typeof result !== 'object') return 3;
    
    const requiredFields = this.getRequiredFields(stageKey);
    const presentFields = requiredFields.filter(field => field in result);
    
    return Math.round((presentFields.length / requiredFields.length) * 10);
  }

  private getRequiredFields(stageKey: string): string[] {
    const fieldMap: Record<string, string[]> = {
      'plotStructure': ['beginning', 'development', 'climax', 'ending'],
      'revisedScript': ['length'],
      'dialogues': ['length'],
      'scenePrompts': ['length']
    };
    
    return fieldMap[stageKey] || [];
  }

  private calculateEfficiency(result: any, stageKey: string): number {
    // 基于结果大小和复杂度估算效率
    if (Array.isArray(result)) {
      return result.length > 0 ? 8 : 4;
    } else if (typeof result === 'string') {
      return result.length > 100 ? 7 : 6;
    } else if (typeof result === 'object' && result !== null) {
      const keys = Object.keys(result);
      return keys.length > 3 ? 8 : 6;
    }
    
    return 5;
  }

  private calculateQuality(result: any, stageKey: string): number {
    let qualityScore = 6; // 基础分数
    
    // 根据不同阶段的质量指标进行评分
    switch (stageKey) {
      case 'plotStructure':
        if (result.climax && result.climax.keyTurningPoint) qualityScore += 2;
        if (result.characterProfiles && result.characterProfiles.length > 0) qualityScore += 1;
        break;
      case 'revisedScript':
        if (typeof result === 'string' && result.includes('[角色]')) qualityScore += 2; // 格式化标记
        if (typeof result === 'string' && result.length > 200) qualityScore += 1; // 内容充实
        break;
      case 'dialogues':
        if (Array.isArray(result) && result.every(d => d.character && d.text)) qualityScore += 3;
        break;
      case 'scenePrompts':
        if (Array.isArray(result) && result.every((s: any) => s.aiOptimization)) qualityScore += 3;
        break;
    }
    
    return Math.min(qualityScore, 10);
  }

  private identifyStrengths(result: any, stageKey: string): string[] {
    const strengths = [];
    
    switch (stageKey) {
      case 'plotStructure':
        if (result.climax?.keyTurningPoint) strengths.push('成功识别关键转折点');
        if (result.characterProfiles?.length > 0) strengths.push('全面的人物分析');
        if (result.emotionRhythm) strengths.push('情感节奏分析完整');
        break;
      case 'revisedScript':
        if (typeof result === 'string' && result.includes('[角色]')) strengths.push('对话格式标准化');
        if (result.artDirection) strengths.push('美术指导完善');
        break;
      case 'dialogues':
        if (Array.isArray(result) && result.length > 0) strengths.push('成功提取对话内容');
        break;
      case 'scenePrompts':
        if (Array.isArray(result) && result.length > 0) strengths.push('生成高质量场景提示词');
        if (Array.isArray(result) && result.some((s: any) => s.aiOptimization)) strengths.push('AI工具优化完备');
        break;
    }
    
    return strengths.length > 0 ? strengths : ['基本功能实现'];
  }

  private identifyWeaknesses(result: any, stageKey: string): string[] {
    const weaknesses = [];
    
    switch (stageKey) {
      case 'plotStructure':
        if (!result.climax?.emotionalExplosion) weaknesses.push('情感爆发点识别不足');
        if (!result.sceneIdentifications || result.sceneIdentifications.length === 0) weaknesses.push('场景识别有限');
        break;
      case 'revisedScript':
        if (!result.timingAdjustments) weaknesses.push('时间调整不够详细');
        break;
      case 'dialogues':
        if (!Array.isArray(result) || result.length === 0) weaknesses.push('对话提取失败');
        break;
      case 'scenePrompts':
        if (!Array.isArray(result) || result.length === 0) weaknesses.push('场景生成失败');
        break;
    }
    
    return weaknesses;
  }

  private identifyIssues(result: any, stageKey: string): StageAnalysis['issues'] {
    const issues: StageAnalysis['issues'] = [];
    
    // 通用问题检测
    if (!result || Object.keys(result).length === 0) {
      issues.push({
        severity: 'critical',
        description: '阶段输出为空',
        impact: '影响后续所有阶段的处理',
        suggestedFix: '检查输入数据格式和处理逻辑'
      });
    }
    
    // 特定阶段的问题
    switch (stageKey) {
      case 'plotStructure':
        if (result.characterProfiles && result.characterProfiles.length > 5) {
          issues.push({
            severity: 'medium',
            description: '人物识别过于碎片化',
            impact: '可能导致人物分析不准确',
            suggestedFix: '优化人物名称识别算法'
          });
        }
        break;
      case 'dialogues':
        if (Array.isArray(result) && result.length === 0) {
          issues.push({
            severity: 'high',
            description: '未能提取任何对话',
            impact: '配音制作缺乏素材',
            suggestedFix: '改进对话识别模式和格式'
          });
        }
        break;
    }
    
    return issues;
  }

  private identifyOptimizationOpportunities(result: any, stageKey: string): string[] {
    const opportunities = [];
    
    switch (stageKey) {
      case 'plotStructure':
        opportunities.push('增加情感深度分析', '改进人物关系图谱', '增强主题识别能力');
        break;
      case 'revisedScript':
        opportunities.push('细化时间分配建议', '增加更多格式选项', '改进文化适应性');
        break;
      case 'dialogues':
        opportunities.push('增加情感标注', '改进语音指导', '支持多种对话格式');
        break;
      case 'scenePrompts':
        opportunities.push('增加风格多样性', '改进连续性检查', '增强细节丰富度');
        break;
    }
    
    return opportunities;
  }

  private estimateResourceUtilization(result: any, stageKey: string): StageAnalysis['resourceUtilization'] {
    // 估算资源使用情况
    const dataSize = JSON.stringify(result).length;
    
    return {
      timeSpent: Math.max(1, Math.round(dataSize / 100)), // 基于数据大小估算
      memoryUsed: `${Math.round(dataSize / 1024)}KB`,
      processingComplexity: dataSize > 5000 ? 'high' : dataSize > 1000 ? 'medium' : 'low'
    };
  }

  private analyzeDataFlow(allResults: any): WorkflowDocumentation['dataFlowAnalysis'] {
    return {
      bottlenecks: this.identifyBottlenecks(allResults),
      efficientPaths: this.identifyEfficientPaths(allResults),
      dataLossPoints: this.identifyDataLossPoints(allResults),
      transformationAccuracy: this.calculateTransformationAccuracy(allResults)
    };
  }

  private identifyBottlenecks(allResults: any): string[] {
    const bottlenecks = [];
    
    // 检查数据传递瓶颈
    if (!allResults.plotStructure) bottlenecks.push('文本分析到内容校正的数据传递');
    if (!allResults.revisedScript) bottlenecks.push('内容校正到台词提取的数据传递');
    if (!allResults.scenePrompts) bottlenecks.push('场景生成的数据处理');
    
    return bottlenecks;
  }

  private identifyEfficientPaths(allResults: any): string[] {
    const efficientPaths = [];
    
    if (allResults.plotStructure && allResults.characterProfiles) {
      efficientPaths.push('人物分析流程高效');
    }
    
    if (allResults.scenePrompts && allResults.scenePrompts.length > 0) {
      efficientPaths.push('场景生成流程稳定');
    }
    
    return efficientPaths;
  }

  private identifyDataLossPoints(allResults: any): string[] {
    const lossPoints = [];
    
    // 检查可能的数据丢失点
    if (allResults.plotStructure && !allResults.characterProfiles) {
      lossPoints.push('人物信息在传递中丢失');
    }
    
    if (allResults.revisedScript && !allResults.dialogues) {
      lossPoints.push('对话信息在提取中丢失');
    }
    
    return lossPoints;
  }

  private calculateTransformationAccuracy(allResults: any): number {
    let totalTransformations = 0;
    let successfulTransformations = 0;
    
    // 检查各个转换的成功率
    if (allResults.plotStructure) {
      totalTransformations++;
      successfulTransformations++;
    }
    
    if (allResults.revisedScript) {
      totalTransformations++;
      successfulTransformations++;
    }
    
    if (allResults.dialogues !== undefined) {
      totalTransformations++;
      successfulTransformations++; // 即使为空也算转换完成
    }
    
    if (allResults.scenePrompts) {
      totalTransformations++;
      successfulTransformations++;
    }
    
    return totalTransformations > 0 ? Math.round((successfulTransformations / totalTransformations) * 100) : 0;
  }

  private performQualityAssessment(allResults: any): WorkflowDocumentation['qualityAssurance'] {
    const validationChecks = [
      { name: '数据完整性', passed: this.checkDataIntegrity(allResults) },
      { name: '格式一致性', passed: this.checkFormatConsistency(allResults) },
      { name: '内容相关性', passed: this.checkContentRelevance(allResults) },
      { name: '输出可用性', passed: this.checkOutputUsability(allResults) }
    ];
    
    const passed = validationChecks.filter(check => check.passed).length;
    const failed = validationChecks.length - passed;
    
    return {
      validationChecksPassed: passed,
      validationChecksFailed: failed,
      qualityScore: Math.round((passed / validationChecks.length) * 10),
      consistencyIssues: this.identifyConsistencyIssues(allResults)
    };
  }

  private checkDataIntegrity(allResults: any): boolean {
    const requiredKeys = ['plotStructure', 'revisedScript'];
    return requiredKeys.every(key => key in allResults && allResults[key] !== null);
  }

  private checkFormatConsistency(allResults: any): boolean {
    // 检查输出格式是否符合预期
    if (allResults.characterProfiles && !Array.isArray(allResults.characterProfiles)) {
      return false;
    }
    
    if (allResults.scenePrompts && !Array.isArray(allResults.scenePrompts)) {
      return false;
    }
    
    return true;
  }

  private checkContentRelevance(allResults: any): boolean {
    // 检查内容是否相关且有意义
    if (allResults.plotStructure && !allResults.plotStructure.beginning) {
      return false;
    }
    
    return true;
  }

  private checkOutputUsability(allResults: any): boolean {
    // 检查输出是否可用于后续处理
    return !!(allResults.revisedScript && allResults.revisedScript.length > 0);
  }

  private identifyConsistencyIssues(allResults: any): string[] {
    const issues = [];
    
    // 检查人物信息一致性
    if (allResults.characterProfiles && allResults.plotStructure?.characterProfiles) {
      const analysisCharacters = allResults.plotStructure.characterProfiles.map((c: any) => c.name);
      const finalCharacters = allResults.characterProfiles.map((c: any) => c.name);
      
      if (analysisCharacters.length !== finalCharacters.length) {
        issues.push('人物数量在不同阶段不一致');
      }
    }
    
    return issues;
  }

  private generateExecutionSummary(allResults: any, stagePerformances: StageAnalysis[]): WorkflowDocumentation['executionSummary'] {
    const totalTime = stagePerformances.reduce((sum, stage) => sum + stage.resourceUtilization.timeSpent, 0);
    const avgQuality = stagePerformances.reduce((sum, stage) => sum + stage.performanceMetrics.quality, 0) / stagePerformances.length;
    
    const inputSize = JSON.stringify(allResults.input || {}).length;
    const outputSize = JSON.stringify(allResults).length - inputSize;
    
    return {
      totalExecutionTime: totalTime,
      stagesCompleted: stagePerformances.filter(stage => stage.performanceMetrics.accuracy > 0).length,
      overallSuccessRate: Math.round(avgQuality * 10),
      dataVolumeProcessed: {
        inputSize,
        outputSize,
        compressionRatio: inputSize > 0 ? Math.round((outputSize / inputSize) * 100) / 100 : 0
      }
    };
  }

  private extractLessonsLearned(stagePerformances: StageAnalysis[], dataFlowAnalysis: any): string[] {
    const lessons = [];
    
    // 从各阶段表现中提取经验
    stagePerformances.forEach(stage => {
      if (stage.performanceMetrics.quality < 7) {
        lessons.push(`${stage.stageName}阶段需要进一步优化以提高质量`);
      }
      
      if (stage.issues.some(issue => issue.severity === 'critical')) {
        lessons.push(`${stage.stageName}阶段存在严重问题需要优先解决`);
      }
    });
    
    if (dataFlowAnalysis.transformationAccuracy < 80) {
      lessons.push('数据传递过程需要加强质量控制');
    }
    
    return lessons.length > 0 ? lessons : ['整体流程运行良好，继续保持'];
  }

  private identifyBestPractices(stagePerformances: StageAnalysis[], qualityAssurance: any): string[] {
    const practices = [];
    
    // 识别成功的做法
    const highQualityStages = stagePerformances.filter(stage => stage.performanceMetrics.quality >= 8);
    
    highQualityStages.forEach(stage => {
      practices.push(`${stage.stageName}的高质量处理方法值得推广`);
      stage.strengths.forEach(strength => {
        practices.push(`${strength} - 来自${stage.stageName}阶段`);
      });
    });
    
    if (qualityAssurance.validationChecksPassed >= 3) {
      practices.push('质量保证机制运行有效');
    }
    
    return practices.length > 0 ? practices : ['持续改进流程和方法'];
  }

  private generateImprovementRecommendations(workflowDoc: WorkflowDocumentation, improvementFocus: string[]): ImprovementRecommendation[] {
    const recommendations: ImprovementRecommendation[] = [];
    
    // 基于工作流分析生成建议
    recommendations.push(...this.generateProcessImprovements(workflowDoc));
    recommendations.push(...this.generateTechnologyImprovements(workflowDoc));
    recommendations.push(...this.generateQualityImprovements(workflowDoc));
    recommendations.push(...this.generateEfficiencyImprovements(workflowDoc));
    
    // 根据用户关注点过滤和优先级排序
    if (improvementFocus.length > 0) {
      return this.prioritizeRecommendations(recommendations, improvementFocus);
    }
    
    return recommendations.sort((a, b) => this.getPriorityWeight(b.priority) - this.getPriorityWeight(a.priority));
  }

  private generateProcessImprovements(workflowDoc: WorkflowDocumentation): ImprovementRecommendation[] {
    const recommendations: ImprovementRecommendation[] = [];
    
    // 基于阶段性能分析生成流程改进建议
    const lowPerformingStages = workflowDoc.stagePerformances.filter(
      stage => stage.performanceMetrics.quality < 7
    );
    
    if (lowPerformingStages.length > 0) {
      recommendations.push({
        category: 'process',
        priority: 'high',
        title: '优化低性能阶段处理流程',
        description: `针对${lowPerformingStages.map(s => s.stageName).join('、')}等性能较低的阶段，优化处理算法和数据流`,
        rationale: '提高整体工作流的处理质量和稳定性',
        expectedBenefits: ['提升输出质量', '减少错误率', '改善用户体验'],
        implementationSteps: [
          '分析低性能阶段的瓶颈',
          '重新设计处理算法',
          '增加中间验证步骤',
          '优化数据传递机制'
        ],
        estimatedEffort: 'significant',
        dependencies: ['算法团队', '测试团队'],
        kpi: ['质量评分提升至8+', '错误率降低50%']
      });
    }
    
    return recommendations;
  }

  private generateTechnologyImprovements(workflowDoc: WorkflowDocumentation): ImprovementRecommendation[] {
    const recommendations: ImprovementRecommendation[] = [];
    
    if (workflowDoc.dataFlowAnalysis.transformationAccuracy < 90) {
      recommendations.push({
        category: 'technology',
        priority: 'medium',
        title: '引入数据验证和纠错机制',
        description: '在各个阶段之间增加数据验证和自动纠错功能',
        rationale: '提高数据传递的准确性和可靠性',
        expectedBenefits: ['减少数据丢失', '提高转换精度', '增强系统稳定性'],
        implementationSteps: [
          '设计数据验证规范',
          '实现自动纠错算法',
          '添加异常处理机制',
          '建立监控告警系统'
        ],
        estimatedEffort: 'moderate',
        dependencies: ['开发团队'],
        kpi: ['数据传输准确率达到95%+', '异常处理覆盖率100%']
      });
    }
    
    return recommendations;
  }

  private generateQualityImprovements(workflowDoc: WorkflowDocumentation): ImprovementRecommendation[] {
    const recommendations: ImprovementRecommendation[] = [];
    
    if (workflowDoc.qualityAssurance.qualityScore < 8) {
      recommendations.push({
        category: 'quality',
        priority: 'high',
        title: '建立全面的质量保证体系',
        description: '构建多层次的质量检查和验证机制',
        rationale: '确保各阶段输出的质量和一致性',
        expectedBenefits: ['提升整体质量', '减少返工', '增强用户信心'],
        implementationSteps: [
          '制定质量标准和检查清单',
          '实现自动化质量检测',
          '建立人工审核流程',
          '收集反馈持续改进'
        ],
        estimatedEffort: 'major',
        dependencies: ['QA团队', '产品团队'],
        kpi: ['质量评分达到9+', '用户满意度提升30%']
      });
    }
    
    return recommendations;
  }

  private generateEfficiencyImprovements(workflowDoc: WorkflowDocumentation): ImprovementRecommendation[] {
    const recommendations: ImprovementRecommendation[] = [];
    
    const totalTime = workflowDoc.executionSummary.totalExecutionTime;
    if (totalTime > 50) {
      recommendations.push({
        category: 'efficiency',
        priority: 'medium',
        title: '优化处理性能和响应速度',
        description: '通过算法优化和并行处理提升系统效率',
        rationale: '减少处理时间，提高用户体验',
        expectedBenefits: ['缩短处理时间', '提高并发能力', '降低资源消耗'],
        implementationSteps: [
          '分析性能瓶颈',
          '优化关键算法',
          '实现并行处理',
          '缓存常用结果'
        ],
        estimatedEffort: 'moderate',
        dependencies: ['性能优化团队'],
        kpi: ['处理时间减少40%', '并发处理能力提升2倍']
      });
    }
    
    return recommendations;
  }

  private prioritizeRecommendations(recommendations: ImprovementRecommendation[], focus: string[]): ImprovementRecommendation[] {
    // 根据用户关注点调整优先级
    return recommendations.map(rec => {
      if (focus.some(f => rec.title.toLowerCase().includes(f.toLowerCase()))) {
        return { ...rec, priority: this.upgradePriority(rec.priority) };
      }
      return rec;
    }).sort((a, b) => this.getPriorityWeight(b.priority) - this.getPriorityWeight(a.priority));
  }

  private upgradePriority(current: ImprovementRecommendation['priority']): ImprovementRecommendation['priority'] {
    const hierarchy: ImprovementRecommendation['priority'][] = ['low', 'medium', 'high', 'urgent'];
    const currentIndex = hierarchy.indexOf(current);
    return hierarchy[Math.min(currentIndex + 1, hierarchy.length - 1)];
  }

  private getPriorityWeight(priority: ImprovementRecommendation['priority']): number {
    const weights: Record<ImprovementRecommendation['priority'], number> = { low: 1, medium: 2, high: 3, urgent: 4 };
    return weights[priority] || 0;
  }

  private buildCharacterDatabase(allResults: any): CharacterProfile[] {
    this.logger.info('Building comprehensive character database');
    
    const characters: CharacterProfile[] = [];
    
    // 从文本分析结果中提取人物信息
    const analysisCharacters = allResults.characterProfiles || allResults.plotStructure?.characterProfiles || [];
    
    analysisCharacters.forEach((char: any, index: number) => {
      const profile: CharacterProfile = {
        id: `char_${index + 1}`,
        name: char.name || `未知角色${index + 1}`,
        role: this.determineCharacterRole(char),
        personality: this.buildPersonalityProfile(char),
        appearance: this.buildAppearanceProfile(char),
        relationships: this.buildRelationshipProfile(char, analysisCharacters),
        characterArc: this.buildCharacterArc(char),
        dialoguePatterns: this.buildDialoguePatterns(char, allResults),
        narrativeRole: this.buildNarrativeRole(char, index, analysisCharacters)
      };
      
      characters.push(profile);
    });
    
    // 如果没有从分析中得到人物，尝试从其他来源提取
    if (characters.length === 0) {
      const extractedChars = this.extractCharactersFromOtherSources(allResults);
      characters.push(...extractedChars);
    }
    
    this.logger.info(`Built character database with ${characters.length} characters`);
    
    return characters;
  }

  private determineCharacterRole(char: any): CharacterProfile['role'] {
    const name = (char.name || '').toLowerCase();
    
    // 基于名称和出现频率判断角色重要性
    if (name.includes('主角') || name.includes('主人公') || char.role === 'main') {
      return 'protagonist';
    } else if (name.includes('反派') || name.includes('敌人') || char.role === 'villain') {
      return 'antagonist';
    } else if (char.importance > 7 || char.appearances > 3) {
      return 'supporting';
    } else {
      return 'minor';
    }
  }

  private buildPersonalityProfile(char: any): CharacterProfile['personality'] {
    return {
      traits: char.personality || ['待分析'],
      temperament: this.inferTemperament(char),
      motivations: char.motivations || ['待明确'],
      fears: char.fears || [],
      strengths: char.strengths || [],
      weaknesses: char.weaknesses || []
    };
  }

  private inferTemperament(char: any): string {
    const traits = char.personality || [];
    
    if (traits.some((trait: string) => trait.includes('勇敢') || trait.includes('积极'))) {
      return '乐观积极';
    } else if (traits.some((trait: string) => trait.includes('谨慎') || trait.includes('稳重'))) {
      return '沉稳理性';
    } else if (traits.some((trait: string) => trait.includes('冲动') || trait.includes('热情'))) {
      return '热情冲动';
    } else {
      return '中性平和';
    }
  }

  private buildAppearanceProfile(char: any): CharacterProfile['appearance'] {
    return {
      physicalFeatures: char.physicalFeatures || ['待描述'],
      clothing: char.clothing || ['待设计'],
      distinctiveMarks: char.distinctiveMarks || [],
      ageRange: char.ageRange || '待确定'
    };
  }

  private buildRelationshipProfile(char: any, allCharacters: any[]): CharacterProfile['relationships'] {
    return {
      allies: char.allies || [],
      enemies: char.enemies || [],
      neutral: char.neutral || [],
      family: char.family || []
    };
  }

  private buildCharacterArc(char: any): CharacterProfile['characterArc'] {
    return {
      initialState: char.initialState || '起始状态待分析',
      transformation: char.transformation || '转变过程待追踪',
      finalState: char.finalState || '最终状态待确定',
      keyMoments: char.keyMoments || []
    };
  }

  private buildDialoguePatterns(char: any, allResults: any): CharacterProfile['dialoguePatterns'] {
    // 从对话提取结果中分析人物的语言模式
    const dialogues = allResults.dialogues || [];
    const characterDialogues = dialogues.filter((d: any) => d.character === char.name);
    
    return {
      speechStyle: this.analyzeSpeechStyle(characterDialogues),
      vocabulary: this.extractVocabulary(characterDialogues),
      catchphrases: this.identifyCatchphrases(characterDialogues),
      emotionalTriggers: this.identifyEmotionalTriggers(characterDialogues)
    };
  }

  private analyzeSpeechStyle(dialogues: any[]): string {
    if (dialogues.length === 0) return '待分析';
    
    const avgLength = dialogues.reduce((sum, d) => sum + (d.text || '').length, 0) / dialogues.length;
    
    if (avgLength > 50) return '详细阐述型';
    if (avgLength > 20) return '中等表达型';
    return '简洁直接型';
  }

  private extractVocabulary(dialogues: any[]): string[] {
    const allText = dialogues.map(d => d.text || '').join(' ');
    const words = allText.split(/\s+/).filter(word => word.length > 2);
    
    // 简单的词汇统计，返回前几个高频词
    const wordFreq = words.reduce((freq, word) => {
      freq[word] = (freq[word] || 0) + 1;
      return freq;
    }, {} as Record<string, number>);
    
    return Object.entries(wordFreq)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([word]) => word);
  }

  private identifyCatchphrases(dialogues: any[]): string[] {
    // 识别重复出现的短语
    const phrases = dialogues.map(d => d.text || '').filter(text => text.length > 0);
    
    if (phrases.length === 0) return [];
    
    // 简单的重复检测
    const repeatedPhrases = phrases.filter((phrase, index) => 
      phrases.indexOf(phrase) !== index
    );
    
    return [...new Set(repeatedPhrases)].slice(0, 3);
  }

  private identifyEmotionalTriggers(dialogues: any[]): string[] {
    const triggers: string[] = [];
    
    dialogues.forEach(dialogue => {
      const text = dialogue.text || '';
      
      if (text.includes('!') || text.includes('！')) {
        triggers.push('激动情绪');
      }
      
      if (text.includes('?') || text.includes('？')) {
        triggers.push('疑问困惑');
      }
      
      if (text.includes('...') || text.includes('…')) {
        triggers.push('犹豫停顿');
      }
    });
    
    return [...new Set(triggers)];
  }

  private buildNarrativeRole(char: any, index: number, allCharacters: any[]): CharacterProfile['narrativeRole'] {
    const totalCharacters = allCharacters.length;
    const importance = Math.max(1, Math.round((totalCharacters - index) / totalCharacters * 10));
    
    return {
      function: this.determineNarrativeFunction(char),
      importance,
      screenTime: this.estimateScreenTime(char, importance),
      storyContribution: this.identifyStoryContributions(char)
    };
  }

  private determineNarrativeFunction(char: any): string {
    const role = char.role || '';
    
    if (role.includes('main') || role.includes('protagonist')) {
      return '推动主线剧情';
    } else if (role.includes('supporting')) {
      return '辅助主角成长';
    } else if (role.includes('villain') || role.includes('antagonist')) {
      return '制造冲突障碍';
    } else {
      return '丰富世界观';
    }
  }

  private estimateScreenTime(char: any, importance: number): string {
    if (importance >= 8) return '主要戏份';
    if (importance >= 6) return '重要配角';
    if (importance >= 4) return '次要角色';
    return '客串角色';
  }

  private identifyStoryContributions(char: any): string[] {
    const contributions = [];
    
    if (char.motivations && char.motivations.length > 0) {
      contributions.push('提供动机驱动');
    }
    
    if (char.relationships && Object.values(char.relationships).flat().length > 0) {
      contributions.push('构建人物关系网');
    }
    
    if (char.characterArc && char.characterArc.keyMoments.length > 0) {
      contributions.push('贡献关键情节');
    }
    
    return contributions.length > 0 ? contributions : ['背景支撑'];
  }

  private extractCharactersFromOtherSources(allResults: any): CharacterProfile[] {
    const characters: CharacterProfile[] = [];
    
    // 从对话中提取人物
    const dialogues = allResults.dialogues || [];
    const dialogueCharacters: string[] = Array.from(new Set(dialogues.map((d: any) => d.character).filter((c: any) => Boolean(c)))) as string[];
    
    dialogueCharacters.forEach((name: string, index: number) => {
      characters.push({
        id: `dialogue_char_${index + 1}`,
        name,
        role: 'minor',
        personality: {
          traits: ['待分析'],
          temperament: '待确定',
          motivations: [],
          fears: [],
          strengths: [],
          weaknesses: []
        },
        appearance: {
          physicalFeatures: ['待描述'],
          clothing: ['待设计'],
          distinctiveMarks: [],
          ageRange: '待确定'
        },
        relationships: {
          allies: [],
          enemies: [],
          neutral: [],
          family: []
        },
        characterArc: {
          initialState: '待分析',
          transformation: '待追踪',
          finalState: '待确定',
          keyMoments: []
        },
        dialoguePatterns: {
          speechStyle: '待分析',
          vocabulary: [],
          catchphrases: [],
          emotionalTriggers: []
        },
        narrativeRole: {
          function: '对话参与者',
          importance: 3,
          screenTime: '客串角色',
          storyContribution: ['对话交流']
        }
      });
    });
    
    return characters;
  }

  private generateFinalReport(workflowDoc: WorkflowDocumentation, recommendations: ImprovementRecommendation[], characterDatabase: CharacterProfile[]): string {
    const reportSections = [
      this.generateExecutiveSummary(workflowDoc),
      this.generatePerformanceAnalysis(workflowDoc),
      this.generateCharacterAnalysis(characterDatabase),
      this.generateRecommendationsSection(recommendations),
      this.generateConclusion(workflowDoc)
    ];
    
    return reportSections.join('\n\n');
  }

  private generateExecutiveSummary(workflowDoc: WorkflowDocumentation): string {
    const { executionSummary, qualityAssurance } = workflowDoc;
    
    return `# 工作流程执行总结报告

## 执行概览
- **总执行时间**: ${executionSummary.totalExecutionTime} 单位
- **完成阶段数**: ${executionSummary.stagesCompleted}/4
- **整体成功率**: ${executionSummary.overallSuccessRate}%
- **质量评分**: ${qualityAssurance.qualityScore}/10

## 关键成果
${workflowDoc.bestPractices.slice(0, 3).map(practice => `- ${practice}`).join('\n')}

## 主要挑战
${workflowDoc.lessonsLearned.slice(0, 3).map(lesson => `- ${lesson}`).join('\n')}`;
  }

  private generatePerformanceAnalysis(workflowDoc: WorkflowDocumentation): string {
    const stageAnalyses = workflowDoc.stagePerformances.map(stage => {
      const metrics = stage.performanceMetrics;
      return `### ${stage.stageName}
- **质量评分**: ${metrics.quality}/10
- **准确性**: ${metrics.accuracy}/10
- **完整性**: ${metrics.completeness}/10
- **效率**: ${metrics.efficiency}/10
- **优势**: ${stage.strengths.slice(0, 2).join(', ') || '无'}
- **待改进**: ${stage.weaknesses.slice(0, 2).join(', ') || '无'}`;
    });
    
    return `## 性能分析

${stageAnalyses.join('\n\n')}

## 数据流分析
- **转换准确率**: ${workflowDoc.dataFlowAnalysis.transformationAccuracy}%
- **识别瓶颈**: ${workflowDoc.dataFlowAnalysis.bottlenecks.join(', ') || '无'}
- **高效路径**: ${workflowDoc.dataFlowAnalysis.efficientPaths.join(', ') || '无'}`;
  }

  private generateCharacterAnalysis(characterDatabase: CharacterProfile[]): string {
    const totalCharacters = characterDatabase.length;
    const protagonists = characterDatabase.filter(c => c.role === 'protagonist').length;
    const supporting = characterDatabase.filter(c => c.role === 'supporting').length;
    const minor = characterDatabase.filter(c => c.role === 'minor').length;
    
    const mainCharacters = characterDatabase
      .filter(c => c.narrativeRole.importance >= 7)
      .slice(0, 3)
      .map(char => `#### ${char.name}
- **角色类型**: ${char.role}
- **重要性**: ${char.narrativeRole.importance}/10
- **性格特点**: ${char.personality.traits.slice(0, 3).join(', ')}
- **叙事功能**: ${char.narrativeRole.function}`);

    return `## 人物分析

### 人物统计
- **总人数**: ${totalCharacters}
- **主角**: ${protagonists}
- **配角**: ${supporting}
- **次要角色**: ${minor}

### 主要人物
${mainCharacters.join('\n\n')}

### 人物发展
${characterDatabase.length > 0 ? '已建立完整的人物档案，包含性格、关系、成长轨迹等信息' : '暂未识别到明确的角色信息'}`;
  }

  private generateRecommendationsSection(recommendations: ImprovementRecommendation[]): string {
    const prioritizedRecs = recommendations.slice(0, 5);
    
    const recDetails = prioritizedRecs.map(rec => `### ${rec.title} (${rec.priority})
**类别**: ${rec.category}
**描述**: ${rec.description}
**预期收益**: ${rec.expectedBenefits.join(', ')}
**实施难度**: ${rec.estimatedEffort}
**关键步骤**: ${rec.implementationSteps.slice(0, 3).join(' -> ')}`);

    return `## 改进建议

### 优先级建议
${recDetails.join('\n\n')}

### 建议汇总
共生成 ${recommendations.length} 条改进建议，涵盖流程优化、技术升级、质量提升等多个维度。建议按照优先级逐步实施，重点关注高优先级和高影响力的改进项。`;
  }

  private generateConclusion(workflowDoc: WorkflowDocumentation): string {
    return `## 结论与展望

### 总体评价
本次工作流程执行${workflowDoc.qualityAssurance.qualityScore >= 8 ? '成功' : '基本成功'}，各阶段协同运作良好，产出质量${workflowDoc.qualityAssurance.qualityScore >= 7 ? '达标' : '有待提升'}。

### 下一步计划
1. 优先解决关键问题和瓶颈
2. 实施高优先级的改进建议
3. 持续监控和优化流程性能
4. 收集用户反馈并迭代改进

### 长期愿景
建立更加智能化、自动化的小说到动画转换系统，提供更高质量的输出和更好的用户体验。

---
*报告生成时间: ${new Date().toLocaleString('zh-CN')}*
*系统版本: v1.0.0*`;
  }
}