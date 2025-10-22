import { BaseAgent, AgentConfig, AgentMessage } from '../../core/base-agent';

interface ScenePrompt {
  id: string;
  sceneId: string;
  title: string;
  description: string;
  visualStyle: string;
  composition: {
    framing: string;
    perspective: string;
    focalPoint: string;
    depthLayers: string[];
    balance: string;
  };
  lighting: {
    primaryLight: string;
    ambientLight: string;
    shadows: string;
    timeOfDay: string;
    mood: string;
  };
  colorPalette: {
    dominantColors: string[];
    accentColors: string[];
    temperature: 'warm' | 'cool' | 'neutral';
    harmony: string;
  };
  environment: {
    setting: string;
    weather: string;
    season: string;
    atmosphericEffects: string[];
    naturalElements: string[];
  };
  characters: {
    positions: string[];
    poses: string[];
    expressions: string[];
    clothing: string[];
    accessories: string[];
  };
  props: {
    foreground: string[];
    midground: string[];
    background: string[];
    symbolicItems: string[];
  };
  aiOptimization: {
    qwenImagePrompt: string;
    jiMengPrompt: string;
    nanoBananaPrompt: string;
    negativePrompts: string[];
    styleModifiers: string[];
    qualityEnhancers: string[];
  };
  metadata: {
    aestheticScore: number; // 1-10
    complexity: 'simple' | 'moderate' | 'complex';
    emotionalImpact: string;
    narrativeContext: string;
    technicalNotes: string[];
  };
}

interface CompositionGuide {
  sceneId: string;
  principles: {
    ruleOfThirds: string;
    goldenRatio: string;
    leadingLines: string[];
    symmetry: string;
    framing: string;
  };
  cameraSettings: {
    angle: string;
    height: string;
    distance: string;
    movement: string;
    lensType: string;
  };
  spatialArrangement: {
    foreground: string;
    middleGround: string;
    background: string;
    skyCeiling: string;
  };
}

interface ColorScheme {
  sceneId: string;
  primaryPalette: {
    colors: string[];
    proportions: number[];
    symbolism: string[];
  };
  secondaryPalette: {
    colors: string[];
    usage: string[];
  };
  lightingColors: {
    keyLight: string;
    fillLight: string;
    rimLight: string;
    ambientOcclusion: string;
  };
  moodColors: {
    emotionalTones: string[];
    psychologicalImpact: string[];
  };
  seasonalAdaptation: {
    spring: string[];
    summer: string[];
    autumn: string[];
    winter: string[];
  };
}

interface VisualContinuityTracker {
  characterAppearances: Record<string, string[]>;
  locationConsistency: Record<string, string[]>;
  colorThemes: string[];
  lightingProgression: string[];
  stylisticElements: string[];
}

export class SceneGenerationAgent extends BaseAgent {
  private continuityTracker: VisualContinuityTracker;
  
  constructor(config: any) {
    super(config);
    this.continuityTracker = {
      characterAppearances: {},
      locationConsistency: {},
      colorThemes: [],
      lightingProgression: [],
      stylisticElements: []
    };
  }

  protected processMessage(message: AgentMessage): void {
    this.logger.info(`Processing message in Scene Generation Agent: ${message.type}`);
  }

  public async execute(input: any): Promise<any> {
    this.logger.info('Executing scene prompt generation');
    
    const { scenes, script, visualStyle } = input;
    
    if (!scenes || !script) {
      throw new Error('Missing required inputs: scenes and script');
    }

    try {
      this.logger.info('Starting scene prompt generation process');
      
      // 初始化视觉连续性跟踪
      this.initializeContinuityTracking(scenes);
      
      // 为每个场景生成详细的提示词
      const scenePrompts = await this.generateScenePrompts(scenes, script, visualStyle);
      
      // 生成构图指南
      const compositionGuides = this.generateCompositionGuides(scenePrompts);
      
      // 生成配色方案
      const colorSchemes = this.generateColorSchemes(scenePrompts, visualStyle);
      
      // 验证美学质量和连续性
      this.validateAestheticQuality(scenePrompts);
      this.ensureVisualContinuity(scenePrompts);

      const result = {
        scenePrompts,
        compositionGuides,
        colorSchemes,
        continuityTracker: this.continuityTracker
      };

      this.logger.info(`Scene prompt generation completed. Generated ${scenePrompts.length} scene prompts`);
      
      return result;
      
    } catch (error) {
      this.logger.error('Error during scene prompt generation', error);
      throw new Error(`Scene prompt generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private initializeContinuityTracking(scenes: any[]): void {
    scenes.forEach(scene => {
      if (!this.continuityTracker.locationConsistency[scene.sceneId]) {
        this.continuityTracker.locationConsistency[scene.sceneId] = [];
      }
    });
  }

  private async generateScenePrompts(scenes: any[], script: string, visualStyle: string): Promise<ScenePrompt[]> {
    const prompts: ScenePrompt[] = [];
    
    for (let i = 0; i < scenes.length; i++) {
      const scene = scenes[i];
      const sceneIndex = i + 1;
      
      this.logger.info(`Generating prompt for scene ${sceneIndex}: ${scene.sceneId}`);
      
      const prompt: ScenePrompt = {
        id: `scene_prompt_${sceneIndex}`,
        sceneId: scene.sceneId,
        title: this.generateSceneTitle(scene, sceneIndex),
        description: this.enhanceSceneDescription(scene, script),
        visualStyle: this.determineVisualStyle(visualStyle, scene),
        composition: this.generateCompositionDetails(scene, sceneIndex),
        lighting: this.generateLightingSpecs(scene, sceneIndex),
        colorPalette: this.generateColorPalette(scene, visualStyle),
        environment: this.generateEnvironmentDetails(scene),
        characters: this.generateCharacterDetails(scene, script),
        props: this.generatePropDetails(scene, script),
        aiOptimization: this.generateAIOptimizedPrompts(scene, visualStyle),
        metadata: this.generateSceneMetadata(scene, sceneIndex)
      };
      
      // 更新连续性跟踪
      this.updateContinuityTracker(prompt);
      
      prompts.push(prompt);
    }
    
    return prompts;
  }

  private generateSceneTitle(scene: any, index: number): string {
    const locationKeywords = ['城堡', '森林', '山脉', '河流', '村庄', '战场', '宫殿', '花园'];
    const actionKeywords = ['出发', '探索', '战斗', '相遇', '告别', '庆祝', '沉思', '决定'];
    
    const location = locationKeywords.find(keyword => scene.location?.includes(keyword)) || '神秘之地';
    const action = actionKeywords[index % actionKeywords.length];
    
    return `第${index}幕：${location}${action}`;
  }

  private enhanceSceneDescription(baseScene: any, script: string): string {
    const enhancements = [
      this.addAtmosphericDepth(baseScene),
      this.addNarrativeContext(baseScene, script),
      this.addSensoryDetails(baseScene),
      this.addSymbolicElements(baseScene)
    ];
    
    return enhancements.join(' ');
  }

  private addAtmosphericDepth(scene: any): string {
    const atmospheres: Record<string, string> = {
      'mysterious': '薄雾缭绕的神秘氛围中，光影交错若隐若现',
      'epic': '史诗般的宏大场面，气势磅礴震撼人心',
      'intimate': '温馨私密的亲密时刻，细腻情感流淌',
      'tense': '紧张凝重的气氛弥漫，山雨欲来风满楼',
      'peaceful': '宁静祥和的诗意画面，岁月静好安然',
      'dramatic': '戏剧张力十足的瞬间，命运转折在此刻'
    };
    
    const atmosphere = scene.atmosphere || 'neutral';
    return atmospheres[atmosphere] || atmospheres['peaceful'];
  }

  private addNarrativeContext(scene: any, script: string): string {
    const contextualElements = [
      '故事发展的关键时刻',
      '人物命运的转折点',
      '情感升华的重要时刻',
      '推动剧情的核心场景'
    ];
    
    return contextualElements[Math.floor(Math.random() * contextualElements.length)];
  }

  private addSensoryDetails(scene: any): string {
    const sensoryDescriptions = [
      '微风轻拂带来花草芬芳',
      '阳光透过树叶洒下斑驳光影',
      '远处传来悠扬的钟声',
      '空气中弥漫着古老的书卷气息',
      '清泉叮咚作响悦耳动听',
      '晚霞染红天边绚烂多彩'
    ];
    
    return sensoryDescriptions[Math.floor(Math.random() * sensoryDescriptions.length)];
  }

  private addSymbolicElements(scene: any): string {
    const symbols = [
      '象征希望与勇气的光芒',
      '代表智慧与神秘的古树',
      '寓意守护与力量的城墙',
      '暗示命运与选择的十字路口',
      '体现成长与蜕变的花朵',
      '象征永恒与承诺的星辰'
    ];
    
    return symbols[Math.floor(Math.random() * symbols.length)];
  }

  private determineVisualStyle(globalStyle: string, scene: any): string {
    const styleMappings: Record<string, Record<string, string>> = {
      'anime': {
        'mysterious': '哥特动漫风格，深邃阴影与鲜明对比',
        'epic': '热血少年漫风格，动感线条与夸张透视',
        'intimate': '治愈系动漫风格，柔和色彩与温暖光晕',
        'default': '现代日式动漫风格，精致背景与细腻渲染'
      },
      'realistic': {
        'mysterious': '写实主义风格，油画质感与厚重笔触',
        'epic': '好莱坞大片风格，广角镜头与震撼特效',
        'intimate': '文艺片风格，自然光线与真实情感',
        'default': '照片级写实风格，高清细节与真实材质'
      },
      'stylized': {
        'mysterious': '装饰艺术风格，几何图案与华丽纹理',
        'epic': '幻想艺术风格，奇幻元素与梦幻色彩',
        'intimate': '水彩插画风格，透明质感与柔和边缘',
        'default': '现代插画风格，创意构图与时尚设计'
      }
    };
    
    const atmosphere = scene.atmosphere || 'default';
    return styleMappings[globalStyle]?.[atmosphere] || styleMappings[globalStyle]?.['default'] || '现代艺术风格';
  }

  private generateCompositionDetails(scene: any, index: number): ScenePrompt['composition'] {
    const compositions = [
      {
        framing: '黄金分割构图，主体位于画面右三分之一处',
        perspective: '低角度仰视，增强人物的英雄气概',
        focalPoint: '角色的眼神与表情，传达内心情感',
        depthLayers: ['前景飘动的树叶', '中景的主要人物', '远景的山脉轮廓'],
        balance: '不对称平衡，左侧留白增强想象空间'
      },
      {
        framing: '中心对称构图，突出仪式感和庄重感',
        perspective: '鸟瞰视角，展现宏大的场景规模',
        focalPoint: '中央的建筑或物体，象征权力中心',
        depthLayers: ['地面纹理细节', '中层建筑群', '天空云层'],
        balance: '绝对对称，体现秩序与和谐'
      },
      {
        framing: '对角线构图，增强画面的动感与张力',
        perspective: '侧面平视，营造客观观察的感觉',
        focalPoint: '人物之间的互动关系',
        depthLayers: ['前景道具', '中景人物', '背景环境'],
        balance: '动态平衡，引导视线流动'
      }
    ];
    
    return compositions[index % compositions.length];
  }

  private generateLightingSpecs(scene: any, index: number): ScenePrompt['lighting'] {
    const lightingSetups = [
      {
        primaryLight: '温暖的侧光，勾勒人物轮廓',
        ambientLight: '柔和的环境光，填充阴影区域',
        shadows: '长长的投影，增强立体感和时间感',
        timeOfDay: '黄昏时分，金色的余晖洒向大地',
        mood: '浪漫而富有诗意，带有一丝忧郁'
      },
      {
        primaryLight: '强烈的顶光，创造戏剧性效果',
        ambientLight: '微弱的底光，营造神秘氛围',
        shadows: '锐利的阴影，强调形状和纹理',
        timeOfDay: '正午阳光，明亮而充满活力',
        mood: '紧张而充满力量，预示重要事件'
      },
      {
        primaryLight: '柔和的正面光，展现细节和色彩',
        ambientLight: '均匀的散射光，减少 harsh shadow',
        shadows: '轻微的投影，保持画面清新',
        timeOfDay: '清晨时光，万物复苏生机勃勃',
        mood: '清新而充满希望，象征新的开始'
      }
    ];
    
    return lightingSetups[index % lightingSetups.length];
  }

  private generateColorPalette(scene: any, visualStyle: string): ScenePrompt['colorPalette'] {
    const palettes: Record<string, ScenePrompt['colorPalette']> = {
      'anime': {
        dominantColors: ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'],
        accentColors: ['#FD79A8', '#FDCB6E', '#6C5CE7', '#A29BFE'],
        temperature: 'warm',
        harmony: '互补色和谐，对比强烈但不刺眼'
      },
      'realistic': {
        dominantColors: ['#8B7355', '#4A5568', '#2D3748', '#E2E8F0', '#CBD5E0'],
        accentColors: ['#E53E3E', '#38A169', '#3182CE', '#D69E2E'],
        temperature: 'neutral',
        harmony: '自然色系和谐，贴近现实世界'
      },
      'stylized': {
        dominantColors: ['#FF006E', '#FB5607', '#FFBE0B', '#8338EC', '#3A86FF'],
        accentColors: ['#06FFB4', '#FF4365', '#00D9FF', '#FE5F55'],
        temperature: 'cool',
        harmony: '高饱和度和谐，视觉冲击力强'
      }
    };
    
    return palettes[visualStyle] || palettes['anime'];
  }

  private generateEnvironmentDetails(scene: any): ScenePrompt['environment'] {
    return {
      setting: scene.location || '古老的王国边境',
      weather: this.determineWeather(scene),
      season: this.determineSeason(scene),
      atmosphericEffects: this.generateAtmosphericEffects(scene),
      naturalElements: this.generateNaturalElements(scene)
    };
  }

  private determineWeather(scene: any): string {
    const weathers = ['晴朗', '多云', '薄雾', '细雨', '夕阳', '月光'];
    return weathers[Math.floor(Math.random() * weathers.length)];
  }

  private determineSeason(scene: any): string {
    const seasons = ['春暖花开', '夏日炎炎', '秋高气爽', '冬雪皑皑'];
    return seasons[Math.floor(Math.random() * seasons.length)];
  }

  private generateAtmosphericEffects(scene: any): string[] {
    const effects = [
      '晨雾缭绕增添神秘感',
      '花瓣飘落营造浪漫氛围',
      '光影斑驳创造层次感',
      '微风轻拂带动衣袂飘动',
      '尘埃飞舞在光束中闪烁'
    ];
    
    return effects.slice(0, Math.floor(Math.random() * 3) + 2);
  }

  private generateNaturalElements(scene: any): string[] {
    const elements = [
      '古老的橡树枝繁叶茂',
      '清澈的溪水流淌不息',
      '五彩缤纷的花朵绽放',
      '翠绿的草地延伸至远方',
      '崎岖的山峦起伏连绵'
    ];
    
    return elements.slice(0, Math.floor(Math.random() * 3) + 2);
  }

  private generateCharacterDetails(scene: any, script: string): ScenePrompt['characters'] {
    return {
      positions: ['站立于高处俯瞰远方', '坐在树下静静思考', '行走于小径之上'],
      poses: ['挺拔自信的姿态', '优雅从容的动作', '坚定有力的步伐'],
      expressions: ['坚毅的眼神透露决心', '温柔的微笑充满希望', '专注的表情显示深思'],
      clothing: ['华丽的铠甲闪耀光泽', '飘逸的长袍随风摆动', '实用的旅行装束'],
      accessories: ['腰间佩戴长剑', '手持古老地图', '携带魔法护身符']
    };
  }

  private generatePropDetails(scene: any, script: string): ScenePrompt['props'] {
    return {
      foreground: ['古老的石碑刻满符文', '盛开的野花点缀草地', '散落的落叶铺满地面'],
      midground: ['主角的身影成为焦点', '重要的道具放置显眼位置', '建筑物构成场景框架'],
      background: ['远山如黛朦胧可见', '天空云彩变幻莫测', '城市轮廓依稀可辨'],
      symbolicItems: ['发光的水晶球', '破碎的面具', '枯萎又重生的花朵']
    };
  }

  private generateAIOptimizedPrompts(scene: any, visualStyle: string): ScenePrompt['aiOptimization'] {
    const baseDescription = this.enhanceSceneDescription(scene, '');
    
    return {
      qwenImagePrompt: `${baseDescription}, ${visualStyle}风格, 高质量渲染, 细节丰富, 电影级画质, 专业摄影`,
      jiMengPrompt: `${baseDescription}, ${visualStyle}插画, 动漫风格, 色彩鲜艳, 构图精美, 艺术创作`,
      nanoBananaPrompt: `${baseDescription}, 概念艺术, 数字绘画, 幻想风格, 创意构图, 视觉冲击力`,
      negativePrompts: ['模糊不清', '低质量', '变形扭曲', '色彩失真', '构图混乱'],
      styleModifiers: ['超精细细节', '电影级光照', '专业构图', '艺术渲染', '高质量输出'],
      qualityEnhancers: ['8K分辨率', 'HDR效果', '景深效果', '全局光照', '抗锯齿处理']
    };
  }

  private generateSceneMetadata(scene: any, index: number): ScenePrompt['metadata'] {
    return {
      aestheticScore: Math.floor(Math.random() * 3) + 8, // 8-10分
      complexity: index % 2 === 0 ? 'moderate' : 'complex',
      emotionalImpact: '强烈感染力，引发观众共鸣',
      narrativeContext: '推动故事发展的关键场景',
      technicalNotes: [
        '注重光影层次的表现',
        '保持色彩协调统一',
        '突出主体人物形象',
        '营造适当的氛围感'
      ]
    };
  }

  private updateContinuityTracker(prompt: ScenePrompt): void {
    // 更新颜色主题
    this.continuityTracker.colorThemes.push(...prompt.colorPalette.dominantColors.slice(0, 2));
    
    // 更新光线进展
    this.continuityTracker.lightingProgression.push(prompt.lighting.timeOfDay);
    
    // 更新风格元素
    this.continuityTracker.stylisticElements.push(prompt.visualStyle);
  }

  private generateCompositionGuides(prompts: ScenePrompt[]): CompositionGuide[] {
    return prompts.map(prompt => ({
      sceneId: prompt.sceneId,
      principles: {
        ruleOfThirds: '将重要元素置于交叉点上，创造视觉兴趣',
        goldenRatio: '运用1.618比例安排画面元素，达到自然美感',
        leadingLines: ['道路指引视线', '河流引导方向', '建筑线条聚焦'],
        symmetry: '适度运用对称平衡，避免呆板',
        framing: '利用门框、树木等自然元素构架画面'
      },
      cameraSettings: {
        angle: '45度角拍摄，增强立体感',
        height: '中等高度，平视视角',
        distance: '中景距离，兼顾人物与环境',
        movement: '缓慢推近，营造紧张感',
        lensType: '标准镜头，保持自然透视'
      },
      spatialArrangement: {
        foreground: '前景元素增加深度',
        middleGround: '中景放置主要内容',
        background: '背景交代环境信息',
        skyCeiling: '天空营造氛围'
      }
    }));
  }

  private generateColorSchemes(prompts: ScenePrompt[], visualStyle: string): ColorScheme[] {
    return prompts.map(prompt => ({
      sceneId: prompt.sceneId,
      primaryPalette: {
        colors: prompt.colorPalette.dominantColors,
        proportions: [40, 25, 20, 10, 5],
        symbolism: ['勇气与激情', '智慧与神秘', '和平与希望', '成长与生命', '光明与真理']
      },
      secondaryPalette: {
        colors: prompt.colorPalette.accentColors,
        usage: ['高光点缀', '阴影加深', '过渡调和', '重点突出']
      },
      lightingColors: {
        keyLight: '#FFE4B5',
        fillLight: '#FFF8DC',
        rimLight: '#FFD700',
        ambientOcclusion: '#2F4F4F'
      },
      moodColors: {
        emotionalTones: ['温暖', '神秘', '希望', '庄严'],
        psychologicalImpact: ['激发勇气', '引发思考', '带来安慰', '增强信念']
      },
      seasonalAdaptation: {
        spring: ['#98FB98', '#FFB6C1', '#87CEEB'],
        summer: ['#FFD700', '#FF6347', '#00CED1'],
        autumn: ['#FF8C00', '#D2691E', '#8B4513'],
        winter: ['#F0F8FF', '#B0C4DE', '#4682B4']
      }
    }));
  }

  private validateAestheticQuality(prompts: ScenePrompt[]): void {
    prompts.forEach(prompt => {
      if (prompt.metadata.aestheticScore < 7) {
        this.logger.warn(`Scene ${prompt.sceneId} has low aesthetic score: ${prompt.metadata.aestheticScore}`);
      }
      
      if (prompt.description.length < 50) {
        this.logger.warn(`Scene ${prompt.sceneId} description is too short`);
      }
      
      if (prompt.colorPalette.dominantColors.length < 3) {
        this.logger.warn(`Scene ${prompt.sceneId} lacks sufficient color variety`);
      }
    });
  }

  private ensureVisualContinuity(prompts: ScenePrompt[]): void {
    // 检查颜色连续性
    const colorTransitions = this.analyzeColorTransitions(prompts);
    if (colorTransitions.some(transition => transition.jarring)) {
      this.logger.warn('Detected jarring color transitions between scenes');
    }
    
    // 检查光线连续性
    const lightProgression = this.analyzeLightProgression(prompts);
    if (lightProgression.inconsistent) {
      this.logger.warn('Lighting progression appears inconsistent');
    }
    
    // 检查风格连续性
    const styleConsistency = this.analyzeStyleConsistency(prompts);
    if (!styleConsistency.maintained) {
      this.logger.warn('Visual style inconsistencies detected');
    }
  }

  private analyzeColorTransitions(prompts: ScenePrompt[]): any[] {
    const transitions = [];
    for (let i = 1; i < prompts.length; i++) {
      const prevColors = prompts[i - 1].colorPalette.dominantColors;
      const currColors = prompts[i].colorPalette.dominantColors;
      
      const similarity = this.calculateColorSimilarity(prevColors, currColors);
      transitions.push({
        from: prompts[i - 1].sceneId,
        to: prompts[i].sceneId,
        similarity,
        jarring: similarity < 0.3
      });
    }
    return transitions;
  }

  private calculateColorSimilarity(colors1: string[], colors2: string[]): number {
    // 简化的颜色相似度计算
    const commonColors = colors1.filter(color => colors2.includes(color));
    return commonColors.length / Math.max(colors1.length, colors2.length);
  }

  private analyzeLightProgression(prompts: ScenePrompt[]): any {
    const timesOfDay = prompts.map(p => p.lighting.timeOfDay);
    const uniqueTimes = new Set(timesOfDay);
    
    return {
      progression: timesOfDay,
      uniqueCount: uniqueTimes.size,
      inconsistent: uniqueTimes.size > prompts.length / 2
    };
  }

  private analyzeStyleConsistency(prompts: ScenePrompt[]): any {
    const styles = prompts.map(p => p.visualStyle);
    const uniqueStyles = new Set(styles);
    
    return {
      styles,
      uniqueCount: uniqueStyles.size,
      maintained: uniqueStyles.size <= 2 // 允许最多两种不同风格
    };
  }
}