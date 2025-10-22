import { BaseAgent, AgentConfig, AgentMessage } from '../../core/base-agent';

interface ArtDirection {
  visualStyle: string;
  colorPalette: string[];
  lightingGuidance: string;
  cameraAngles: string[];
  compositionRules: string[];
  moodIndicators: string[];
  symbolicElements: string[];
}

interface TimingConstraints {
  targetDuration: number; // 分钟
  currentEstimatedDuration: number;
  pacingAdjustments: {
    acceleratedScenes: string[];
    extendedScenes: string[];
    removedScenes: string[];
    condensedDialogues: string[];
  };
  sceneTimingMap: {
    sceneId: string;
    originalDuration: number;
    adjustedDuration: number;
    adjustmentReason: string;
  }[];
}

interface DialogueRequirements {
  formatStyle: 'cinematic' | 'theatrical' | 'narrative';
  characterVoiceConsistency: boolean;
  emotionalAuthenticity: boolean;
  culturalAdaptation: boolean;
  ageAppropriateness: {
    minAge: number;
    maxAge: number;
    restrictedContent: string[];
  };
  languageComplexity: 'simple' | 'moderate' | 'complex';
  dialectRequirement?: string;
}

interface PlotFocusRestrictions {
  emphasizedThemes: string[];
  minimizedElements: string[];
  characterFocusLimits: {
    primaryCharacters: string[];
    secondaryCharacterLimit: number;
    tertiaryCharacterLimit: number;
  };
  subplotManagement: {
    allowedSubplots: string[];
    removedSubplots: string[];
    mergedSubplots: string[];
  };
  genreAlignment: {
    targetGenre: string;
    genreConventions: string[];
    avoidedTropes: string[];
  };
}

interface RevisionMetadata {
  originalTextLength: number;
  revisedTextLength: number;
  compressionRatio: number;
  majorChanges: string[];
  preservationMetrics: {
    plotIntegrity: number; // 1-10
    characterConsistency: number; // 1-10
    thematicCoherence: number; // 1-10
  };
  revisionRationale: string[];
}

export class ContentRevisionAgent extends BaseAgent {
  constructor(config: any) {
    super(config);
  }

  protected processMessage(message: AgentMessage): void {
    this.logger.info(`Processing message in Content Revision Agent: ${message.type}`);
  }

  public async execute(input: any): Promise<any> {
    this.logger.info('Executing content revision');
    
    const { originalText, analysisResult, revisionRequirements, plotStructure, characterProfiles, sceneIdentifications, emotionRhythm } = input;
    
    // 构建完整的分析结果对象
    const fullAnalysisResult = analysisResult || {
      plotStructure,
      characterProfiles,
      sceneIdentifications,
      emotionRhythm
    };
    
    if (!originalText || !fullAnalysisResult.plotStructure || !fullAnalysisResult.characterProfiles) {
      throw new Error('Missing required inputs: originalText and analysis components');
    }

    try {
      this.logger.info('Starting content revision process');
      
      // 解析用户需求
      const parsedRequirements = this.parseRevisionRequirements(revisionRequirements);
      
      // 应用美术导向
      const artDirection = await this.applyArtDirection(fullAnalysisResult, parsedRequirements);
      
      // 处理时间约束
      const timingAdjustments = await this.handleTimingConstraints(originalText, fullAnalysisResult, parsedRequirements);
      
      // 强制对话要求
      const dialogueAdjustments = await this.enforceDialogueRequirements(originalText, parsedRequirements);
      
      // 应用剧情重点限制
      const plotAdjustments = await this.applyPlotFocusRestrictions(fullAnalysisResult, parsedRequirements);
      
      // 综合所有校正生成修订版剧本
      const revisedScript = await this.generateRevisedScript(
        originalText,
        fullAnalysisResult,
        artDirection,
        timingAdjustments,
        dialogueAdjustments,
        plotAdjustments
      );
      
      // 生成修订元数据
      const metadata = this.generateRevisionMetadata(originalText, revisedScript, parsedRequirements);
      
      const result = {
        revisedScript,
        artDirection,
        timingAdjustments,
        dialogueAdjustments,
        plotAdjustments,
        metadata
      };

      this.logger.info(`Content revision completed. Script length: ${revisedScript.length} characters`);
      
      return result;
      
    } catch (error) {
      this.logger.error('Error during content revision', error);
      throw new Error(`Content revision failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private parseRevisionRequirements(requirements: any): any {
    const parsed = {
      artDirection: {
        visualStyle: requirements.visualStyle || 'anime',
        targetAudience: requirements.targetAudience || 'general',
        moodPreference: requirements.moodPreference || 'balanced'
      },
      timingConstraints: {
        targetDuration: requirements.targetDuration || 30, // 默认30分钟
        pacingPreference: requirements.pacingPreference || 'balanced'
      },
      dialogueRequirements: {
        formatStyle: requirements.formatStyle || 'cinematic',
        languageComplexity: requirements.languageComplexity || 'moderate',
        authenticityLevel: requirements.authenticityLevel || 'high'
      },
      plotFocus: {
        emphasizedThemes: requirements.emphasizedThemes || [],
        minimizedElements: requirements.minimizedElements || [],
        genreAlignment: requirements.genre || 'adventure'
      }
    };

    this.logger.info('Parsed revision requirements:', JSON.stringify(parsed, null, 2));
    return parsed;
  }

  private async applyArtDirection(analysisResult: any, requirements: any): Promise<ArtDirection> {
    const { sceneIdentifications, emotionRhythm } = analysisResult;
    const { visualStyle, targetAudience, moodPreference } = requirements.artDirection;

    const artDirection: ArtDirection = {
      visualStyle,
      colorPalette: this.generateColorPalette(emotionRhythm, visualStyle),
      lightingGuidance: this.generateLightingGuidance(sceneIdentifications, emotionRhythm),
      cameraAngles: this.suggestCameraAngles(sceneIdentifications, emotionRhythm),
      compositionRules: this.generateCompositionRules(visualStyle, targetAudience),
      moodIndicators: this.extractMoodIndicators(emotionRhythm),
      symbolicElements: this.identifySymbolicElements(sceneIdentifications)
    };

    return artDirection;
  }

  private async handleTimingConstraints(originalText: string, analysisResult: any, requirements: any): Promise<TimingConstraints> {
    const targetDuration = requirements.timingConstraints.targetDuration;
    const currentEstimatedDuration = this.estimateCurrentDuration(originalText, analysisResult);
    
    const timingConstraints: TimingConstraints = {
      targetDuration,
      currentEstimatedDuration,
      pacingAdjustments: this.calculatePacingAdjustments(currentEstimatedDuration, targetDuration, analysisResult),
      sceneTimingMap: this.generateSceneTimingMap(analysisResult.sceneIdentifications, targetDuration)
    };

    return timingConstraints;
  }

  private async enforceDialogueRequirements(originalText: string, requirements: any): Promise<DialogueRequirements> {
    const dialogueRequirements: DialogueRequirements = {
      formatStyle: requirements.dialogueRequirements.formatStyle,
      characterVoiceConsistency: true,
      emotionalAuthenticity: requirements.dialogueRequirements.authenticityLevel === 'high',
      culturalAdaptation: true,
      ageAppropriateness: {
        minAge: 12,
        maxAge: 99,
        restrictedContent: this.identifyRestrictedContent(originalText)
      },
      languageComplexity: requirements.dialogueRequirements.languageComplexity,
      dialectRequirement: requirements.dialogueRequirements.dialect || null
    };

    return dialogueRequirements;
  }

  private async applyPlotFocusRestrictions(analysisResult: any, requirements: any): Promise<PlotFocusRestrictions> {
    const plotFocus: PlotFocusRestrictions = {
      emphasizedThemes: requirements.plotFocus.emphasizedThemes,
      minimizedElements: requirements.plotFocus.minimizedElements,
      characterFocusLimits: this.calculateCharacterFocusLimits(analysisResult.characterProfiles),
      subplotManagement: this.manageSubplots(analysisResult.plotStructure, requirements.plotFocus),
      genreAlignment: {
        targetGenre: requirements.plotFocus.genreAlignment,
        genreConventions: this.getGenreConventions(requirements.plotFocus.genreAlignment),
        avoidedTropes: this.identifyAvoidedTropes(requirements.plotFocus.genreAlignment)
      }
    };

    return plotFocus;
  }

  private async generateRevisedScript(
    originalText: string,
    analysisResult: any,
    artDirection: ArtDirection,
    timingAdjustments: TimingConstraints,
    dialogueAdjustments: DialogueRequirements,
    plotAdjustments: PlotFocusRestrictions
  ): Promise<string> {
    let revisedScript = originalText;

    // 应用时间压缩/扩展
    revisedScript = this.applyTimingAdjustments(revisedScript, timingAdjustments);
    
    // 应用对话格式标准化
    revisedScript = this.standardizeDialogueFormat(revisedScript, dialogueAdjustments);
    
    // 应用剧情重点调整
    revisedScript = this.adjustPlotFocus(revisedScript, plotAdjustments);
    
    // 注入美术指导元素
    revisedScript = this.injectArtDirectionElements(revisedScript, artDirection);
    
    // 语言润色和文化适配
    revisedScript = this.refineLanguage(revisedScript, dialogueAdjustments);

    return revisedScript;
  }

  private generateRevisionMetadata(originalText: string, revisedScript: string, requirements: any): RevisionMetadata {
    const majorChanges = this.identifyMajorChanges(originalText, revisedScript);
    
    return {
      originalTextLength: originalText.length,
      revisedTextLength: revisedScript.length,
      compressionRatio: revisedScript.length / originalText.length,
      majorChanges,
      preservationMetrics: {
        plotIntegrity: this.assessPlotIntegrity(originalText, revisedScript),
        characterConsistency: this.assessCharacterConsistency(originalText, revisedScript),
        thematicCoherence: this.assessThematicCoherence(originalText, revisedScript)
      },
      revisionRationale: this.generateRevisionRationale(requirements, majorChanges)
    };
  }

  // 以下是具体的辅助方法实现

  private generateColorPalette(emotionRhythm: any, visualStyle: string): string[] {
    const palettes = {
      anime: ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'],
      realistic: ['#2C3E50', '#34495E', '#7F8C8D', '#95A5A6', '#BDC3C7'],
      stylized: ['#E74C3C', '#3498DB', '#2ECC71', '#F39C12', '#9B59B6']
    };

    const basePalette = palettes[visualStyle as keyof typeof palettes] || palettes.anime;
    
    // 根据情感节奏调整颜色
    if (emotionRhythm.emotionalTone.primary === 'tragedy') {
      return basePalette.map(color => this.darkenColor(color, 20));
    } else if (emotionRhythm.emotionalTone.primary === 'comedy') {
      return basePalette.map(color => this.brightenColor(color, 20));
    }
    
    return basePalette;
  }

  private generateLightingGuidance(scenes: any[], emotionRhythm: any): string {
    const guidance: string[] = [];
    
    scenes.forEach((scene, index) => {
      const intensity = emotionRhythm.tensionCurve.phases[index]?.intensity || 5;
      
      if (intensity >= 8) {
        guidance.push(`${scene.sceneId}: 高对比度戏剧性照明，强调阴影和高光`);
      } else if (intensity <= 3) {
        guidance.push(`${scene.sceneId}: 柔和均匀的自然光，营造平和氛围`);
      } else {
        guidance.push(`${scene.sceneId}: 平衡的三点式照明，保持视觉清晰度`);
      }
    });
    
    return guidance.join('; ');
  }

  private suggestCameraAngles(scenes: any[], emotionRhythm: any): string[] {
    const angles: string[] = [];
    
    scenes.forEach((scene, index) => {
      const intensity = emotionRhythm.tensionCurve.phases[index]?.intensity || 5;
      
      if (intensity >= 8) {
        angles.push(`${scene.sceneId}: 使用低角度拍摄增强力量感，特写镜头突出情感`);
      } else if (intensity <= 3) {
        angles.push(`${scene.sceneId}: 采用平视角度和中景镜头，保持客观视角`);
      } else {
        angles.push(`${scene.sceneId}: 运用多种角度组合，丰富视觉层次`);
      }
    });
    
    return angles;
  }

  private generateCompositionRules(visualStyle: string, targetAudience: string): string[] {
    const rules = [];
    
    if (visualStyle === 'anime') {
      rules.push('遵循黄金分割构图原则', '动态线条引导视线流向', '夸张透视增强冲击力');
    } else if (visualStyle === 'realistic') {
      rules.push('保持自然透视关系', '平衡画面元素分布', '注重真实光影效果');
    }
    
    if (targetAudience === 'young') {
      rules.push('使用明亮饱和的色彩', '简洁清晰的主体布局', '避免过于复杂的构图');
    }
    
    return rules;
  }

  private extractMoodIndicators(emotionRhythm: any): string[] {
    const indicators: string[] = [];
    
    emotionRhythm.audienceExperience.laughPoints.forEach((point: string) => {
      indicators.push(`笑点: ${point.substring(0, 50)}...`);
    });
    
    emotionRhythm.audienceExperience.cryPoints.forEach((point: string) => {
      indicators.push(`泪点: ${point.substring(0, 50)}...`);
    });
    
    emotionRhythm.audienceExperience.excitingPoints.forEach((point: string) => {
      indicators.push(`燃点: ${point.substring(0, 50)}...`);
    });
    
    return indicators;
  }

  private identifySymbolicElements(scenes: any[]): string[] {
    const symbols: string[] = [];
    
    scenes.forEach(scene => {
      scene.visualElements.keyObjects.forEach((object: string) => {
        if (this.isSymbolicObject(object)) {
          symbols.push(`${object} - ${scene.sceneId}`);
        }
      });
    });
    
    return symbols;
  }

  private estimateCurrentDuration(text: string, analysisResult: any): number {
    // 简化的时长估算：基于字数和场景数量
    const wordCount = text.length;
    const sceneCount = analysisResult.sceneIdentifications.length;
    const dialogueCount = (text.match(/".*?"/g) || []).length;
    
    // 平均阅读速度和对话影响因子
    const baseDuration = (wordCount / 200) * 60; // 秒
    const sceneImpact = sceneCount * 30; // 每个场景增加30秒
    const dialogueImpact = dialogueCount * 5; // 每句对话增加5秒
    
    return Math.round((baseDuration + sceneImpact + dialogueImpact) / 60); // 转换为分钟
  }

  private calculatePacingAdjustments(currentDuration: number, targetDuration: number, analysisResult: any): any {
    const difference = currentDuration - targetDuration;
    const adjustmentPercentage = Math.abs(difference / currentDuration);
    
    const adjustments = {
      acceleratedScenes: [] as string[],
      extendedScenes: [] as string[],
      removedScenes: [] as string[],
      condensedDialogues: [] as string[]
    };

    if (difference > 0) { // 需要压缩
      const scenesToAccelerate = Math.ceil(analysisResult.sceneIdentifications.length * adjustmentPercentage);
      for (let i = 0; i < scenesToAccelerate && i < analysisResult.sceneIdentifications.length; i++) {
        adjustments.acceleratedScenes.push(analysisResult.sceneIdentifications[i].sceneId);
      }
    } else if (difference < 0) { // 需要扩展
      const scenesToExtend = Math.ceil(analysisResult.sceneIdentifications.length * adjustmentPercentage);
      for (let i = 0; i < scenesToExtend && i < analysisResult.sceneIdentifications.length; i++) {
        adjustments.extendedScenes.push(analysisResult.sceneIdentifications[i].sceneId);
      }
    }

    return adjustments;
  }

  private generateSceneTimingMap(scenes: any[], targetDuration: number): any[] {
    const averageSceneDuration = (targetDuration * 60) / scenes.length; // 秒
    const timingMap: any[] = [];

    scenes.forEach((scene, index) => {
      const intensityVariation = 0.8 + Math.random() * 0.4; // 0.8-1.2的变化范围
      const adjustedDuration = Math.round(averageSceneDuration * intensityVariation);
      
      timingMap.push({
        sceneId: scene.sceneId,
        originalDuration: averageSceneDuration,
        adjustedDuration,
        adjustmentReason: intensityVariation > 1 ? '情感高潮延长' : '过渡场景压缩'
      });
    });

    return timingMap;
  }

  private identifyRestrictedContent(text: string): string[] {
    const restrictedPatterns = [
      /暴力|血腥|杀戮/,
      /色情|裸露/,
      /政治敏感/,
      /宗教极端/
    ];

    const restrictedContent: string[] = [];
    restrictedPatterns.forEach(pattern => {
      if (pattern.test(text)) {
        restrictedContent.push(pattern.source);
      }
    });

    return restrictedContent;
  }

  private calculateCharacterFocusLimits(characters: any[]): any {
    const primaryCharacters = characters
      .filter(char => char.role === 'protagonist')
      .map(char => char.name)
      .slice(0, 3); // 最多3个主角

    return {
      primaryCharacters,
      secondaryCharacterLimit: 5,
      tertiaryCharacterLimit: 10
    };
  }

  private manageSubplots(plotStructure: any, plotFocus: any): any {
    return {
      allowedSubplots: plotFocus.emphasizedThemes,
      removedSubplots: plotFocus.minimizedElements,
      mergedSubplots: [] // 可以根据需要实现
    };
  }

  private getGenreConventions(genre: string): string[] {
    const conventions = {
      adventure: ['探索主题', '英雄成长', '克服困难'],
      romance: ['情感发展', '误会化解', '浪漫结局'],
      mystery: ['线索铺设', '悬疑维持', '真相揭露'],
      fantasy: ['世界观建立', '魔法系统', '善恶对决']
    };

    return conventions[genre as keyof typeof conventions] || conventions.adventure;
  }

  private identifyAvoidedTropes(genre: string): string[] {
    const avoidedTropes = {
      adventure: ['天降神器', '无敌主角', '巧合救场'],
      romance: ['一见钟情', '误会不断', '恶毒女配'],
      mystery: ['凶手自首', '完美犯罪', '超自然解释'],
      fantasy: ['老爷爷指导', '血统论', '等级压制']
    };

    return avoidedTropes[genre as keyof typeof avoidedTropes] || avoidedTropes.adventure;
  }

  private applyTimingAdjustments(script: string, timing: TimingConstraints): string {
    let adjustedScript = script;
    
    // 加速指定场景
    timing.pacingAdjustments.acceleratedScenes.forEach(sceneId => {
      adjustedScript = this.compressScene(adjustedScript, sceneId);
    });
    
    // 扩展指定场景
    timing.pacingAdjustments.extendedScenes.forEach(sceneId => {
      adjustedScript = this.expandScene(adjustedScript, sceneId);
    });
    
    return adjustedScript;
  }

  private compressScene(script: string, sceneId: string): string {
    // 简化的场景压缩实现
    return script.replace(/\n{2,}/g, '\n').replace(/.{200,}/g, match => match.substring(0, 150) + '...');
  }

  private expandScene(script: string, sceneId: string): string {
    // 简化的场景扩展实现
    return script.replace(/(.{100})/, '$1\n[详细描述]');
  }

  private standardizeDialogueFormat(script: string, requirements: DialogueRequirements): string {
    // 标准化对话格式
    let standardized = script;
    
    if (requirements.formatStyle === 'cinematic') {
      standardized = standardized.replace(/"(.*?)"/g, (match, dialogue) => {
        return `[角色]\n${dialogue}\n`;
      });
    }
    
    return standardized;
  }

  private adjustPlotFocus(script: string, plotFocus: PlotFocusRestrictions): string {
    let focusedScript = script;
    
    // 强化主题元素
    plotFocus.emphasizedThemes.forEach(theme => {
      focusedScript = this.emphasizeTheme(focusedScript, theme);
    });
    
    // 弱化次要元素
    plotFocus.minimizedElements.forEach(element => {
      focusedScript = this.minimizeElement(focusedScript, element);
    });
    
    return focusedScript;
  }

  private emphasizeTheme(script: string, theme: string): string {
    // 简化的主题强化实现
    return script.replace(new RegExp(theme, 'gi'), `**${theme}**`);
  }

  private minimizeElement(script: string, element: string): string {
    // 简化的元素弱化实现
    return script.replace(new RegExp(element, 'gi'), '');
  }

  private injectArtDirectionElements(script: string, artDirection: ArtDirection): string {
    let enhancedScript = script;
    
    // 注入色彩指导
    artDirection.colorPalette.forEach((color, index) => {
      enhancedScript = enhancedScript.replace(
        new RegExp(`场景${index + 1}`, 'g'),
        `场景${index + 1}[主色调:${color}]`
      );
    });
    
    return enhancedScript;
  }

  private refineLanguage(script: string, requirements: DialogueRequirements): string {
    let refinedScript = script;
    
    // 根据复杂度调整语言
    if (requirements.languageComplexity === 'simple') {
      refinedScript = refinedScript.replace(/[^一-龥\w\s，。！？]/g, '');
    }
    
    return refinedScript;
  }

  private identifyMajorChanges(original: string, revised: string): string[] {
    const changes = [];
    
    if (Math.abs(original.length - revised.length) > original.length * 0.1) {
      changes.push('文本长度显著调整');
    }
    
    if ((revised.match(/\*\*/g) || []).length > 0) {
      changes.push('主题元素强化');
    }
    
    if ((revised.match(/\[.*?\]/g) || []).length > 0) {
      changes.push('美术指导注入');
    }
    
    return changes;
  }

  private assessPlotIntegrity(original: string, revised: string): number {
    // 简化的情节完整性评估
    const originalEvents = (original.match(/[。！？]/g) || []).length;
    const revisedEvents = (revised.match(/[。！？]/g) || []).length;
    
    return Math.min(10, Math.round((revisedEvents / originalEvents) * 10));
  }

  private assessCharacterConsistency(original: string, revised: string): number {
    // 简化的角色一致性评估
    const originalNames: string[] = (original.match(/[一-龥]{2,4}(?=说|道|想)/g) || []);
    const revisedNames: string[] = (revised.match(/[一-龥]{2,4}(?=说|道|想)/g) || []);
    
    const consistency = revisedNames.filter(name => originalNames.includes(name)).length / Math.max(originalNames.length, 1);
    return Math.round(consistency * 10);
  }

  private assessThematicCoherence(original: string, revised: string): number {
    // 简化的主题连贯性评估
    const originalThemes = this.extractThemes(original);
    const revisedThemes = this.extractThemes(revised);
    
    const overlap = originalThemes.filter(theme => revisedThemes.includes(theme)).length;
    return Math.round((overlap / Math.max(originalThemes.length, 1)) * 10);
  }

  private extractThemes(text: string): string[] {
    const themeKeywords = ['爱情', '友情', '冒险', '成长', '正义', '自由', '家庭', '责任'];
    return themeKeywords.filter(keyword => text.includes(keyword));
  }

  private generateRevisionRationale(requirements: any, changes: string[]): string[] {
    const rationale = [];
    
    if (requirements.timingConstraints.targetDuration) {
      rationale.push(`根据目标时长${requirements.timingConstraints.targetDuration}分钟进行节奏调整`);
    }
    
    if (requirements.artDirection.visualStyle) {
      rationale.push(`采用${requirements.artDirection.visualStyle}视觉风格进行美术指导`);
    }
    
    if (changes.length > 0) {
      rationale.push(`主要变更包括：${changes.join('、')}`);
    }
    
    return rationale;
  }

  // 颜色处理辅助方法
  private darkenColor(color: string, percent: number): string {
    // 简化的颜色变暗实现
    return color; // 实际应用中应实现真实的颜色变换
  }

  private brightenColor(color: string, percent: number): string {
    // 简化的颜色变亮实现
    return color; // 实际应用中应实现真实的颜色变换
  }

  private isSymbolicObject(object: string): boolean {
    const symbolicObjects = ['剑', '王冠', '镜子', '钥匙', '书', '花', '鸟'];
    return symbolicObjects.some(symbol => object.includes(symbol));
  }
}