import { BaseAgent, AgentConfig, AgentMessage } from '../../core/base-agent';

interface PlotStructure {
  beginning: {
    sceneSetting: string[];
    characterIntroduction: string[];
    timeline: string;
  };
  development: {
    conflictUnfolding: string[];
    plotProgression: string[];
    risingAction: string[];
  };
  climax: {
    keyTurningPoint: string;
    emotionalExplosion: string;
    peakMoment: string;
  };
  ending: {
    plotResolution: string[];
    suspenseElements: string[];
    conclusion: string;
  };
}

interface CharacterProfile {
  name: string;
  role: 'protagonist' | 'antagonist' | 'supporting' | 'minor';
  personality: string[];
  motivations: string[];
  goals: string[];
  relationships: {
    characterName: string;
    relationshipType: string;
    dynamics: string;
  }[];
  characterArc: {
    initialState: string;
    transformation: string;
    finalState: string;
  };
}

interface SceneIdentification {
  sceneId: string;
  location: string;
  environment: string;
  atmosphere: string;
  timeFlow: string;
  spatialTransition: string;
  visualElements: {
    keyObjects: string[];
    actionDetails: string[];
    sceneryDescription: string[];
  };
  significance: string;
}

interface EmotionRhythm {
  tensionCurve: {
    phases: Array<{
      segment: string;
      intensity: number; // 1-10
      description: string;
    }>;
  };
  emotionalTone: {
    primary: 'comedy' | 'tragedy' | 'passionate' | 'warmth' | 'mixed';
    secondary: string[];
    moodTransitions: Array<{
      from: string;
      to: string;
      trigger: string;
    }>;
  };
  audienceExperience: {
    laughPoints: string[];
    cryPoints: string[];
    excitingPoints: string[];
    shockingMoments: string[];
  };
}

export class NovelTextAnalysisAgent extends BaseAgent {
  constructor(config: any) {
    super(config);
  }

  protected processMessage(message: AgentMessage): void {
    this.logger.info(`Processing message in Text Analysis Agent: ${message.type}`);
  }

  public async execute(input: any): Promise<any> {
    this.logger.info('Executing novel text analysis');
    this.logger.info('Input type:', typeof input);
    this.logger.info('Input keys:', input ? Object.keys(input) : 'null/undefined');
    this.logger.info('Input received:', JSON.stringify(input, null, 2));
    
    const { novelText, analysisRequirements } = input || {};
    
    this.logger.info('Extracted novelText:', novelText);
    this.logger.info('Extracted analysisRequirements:', analysisRequirements);
    
    if (!novelText || typeof novelText !== 'string') {
      this.logger.error('Validation failed - novelText:', novelText, 'type:', typeof novelText);
      throw new Error('Invalid novel text provided');
    }

    try {
      // 预处理文本
      const processedText = this.preprocessText(novelText);
      
      // 执行四个维度的分析
      const plotStructure = await this.analyzePlotStructure(processedText);
      const characterProfiles = await this.analyzeCharacters(processedText);
      const sceneIdentifications = await this.identifyScenes(processedText);
      const emotionRhythm = await this.analyzeEmotionRhythm(processedText);

      const analysisResult = {
        plotStructure,
        characterProfiles,
        sceneIdentifications,
        emotionRhythm,
        metadata: {
          textLength: novelText.length,
          wordCount: this.countWords(novelText),
          paragraphCount: this.countParagraphs(novelText),
          analysisTimestamp: new Date().toISOString(),
          analysisDepth: analysisRequirements?.detailLevel || 'standard'
        }
      };

      this.logger.info(`Text analysis completed. Found ${characterProfiles.length} characters, ${sceneIdentifications.length} scenes`);
      this.logger.info('About to return result, type:', typeof analysisResult);
      this.logger.info('Result has plotStructure:', !!analysisResult.plotStructure);
      this.logger.info('Result has characterProfiles:', !!analysisResult.characterProfiles);
      
      const finalResult = analysisResult;
      this.logger.info('Final result prepared');
      return finalResult;
      
    } catch (error) {
      this.logger.error('Error during text analysis', error);
      throw new Error(`Text analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private preprocessText(text: string): string[] {
    // 文本预处理：分段落、清理格式
    const cleaned = text
      .replace(/\r\n/g, '\n')
      .split('\n')
      .filter(line => line.trim().length > 0)
      .map(line => line.trim());
    
    // 如果没有有效的段落，将整个文本作为单个段落处理
    if (cleaned.length === 0 && text.trim().length > 0) {
      return [text.trim()];
    }
    
    return cleaned;
  }

  private countWords(text: string): number {
    return text.replace(/\s+/g, ' ').trim().split(' ').length;
  }

  private countParagraphs(text: string): number {
    return text.split(/\n\s*\n/).filter(p => p.trim().length > 0).length;
  }

  private async analyzePlotStructure(paragraphs: string[]): Promise<PlotStructure> {
    // 情节结构分析 - 识别开端、发展、高潮、结尾
    const totalParagraphs = paragraphs.length;
    
    // 简化的段落分配策略（实际应用中可以使用更复杂的NLP算法）
    const beginningEnd = Math.floor(totalParagraphs * 0.25);
    const developmentEnd = Math.floor(totalParagraphs * 0.65);
    const climaxEnd = Math.floor(totalParagraphs * 0.85);

    const beginningParagraphs = paragraphs.slice(0, beginningEnd);
    const developmentParagraphs = paragraphs.slice(beginningEnd, developmentEnd);
    const climaxParagraphs = paragraphs.slice(developmentEnd, climaxEnd);
    const endingParagraphs = paragraphs.slice(climaxEnd);

    return {
      beginning: {
        sceneSetting: this.extractSceneSettings(beginningParagraphs),
        characterIntroduction: this.extractCharacterIntroductions(beginningParagraphs),
        timeline: this.extractTimeline(beginningParagraphs)
      },
      development: {
        conflictUnfolding: this.extractConflicts(developmentParagraphs),
        plotProgression: this.extractPlotProgression(developmentParagraphs),
        risingAction: this.extractRisingAction(developmentParagraphs)
      },
      climax: {
        keyTurningPoint: this.extractKeyTurningPoint(climaxParagraphs),
        emotionalExplosion: this.extractEmotionalExplosion(climaxParagraphs),
        peakMoment: this.extractPeakMoment(climaxParagraphs)
      },
      ending: {
        plotResolution: this.extractResolutions(endingParagraphs),
        suspenseElements: this.extractSuspenseElements(endingParagraphs),
        conclusion: this.extractConclusion(endingParagraphs)
      }
    };
  }

  private async analyzeCharacters(paragraphs: string[]): Promise<CharacterProfile[]> {
    // 人物解析 - 识别主要角色、关系、成长弧线
    const characterNames = this.extractCharacterNames(paragraphs);
    const profiles: CharacterProfile[] = [];

    for (const name of characterNames) {
      const profile: CharacterProfile = {
        name,
        role: this.determineCharacterRole(name, paragraphs),
        personality: this.extractPersonalityTraits(name, paragraphs),
        motivations: this.extractMotivations(name, paragraphs),
        goals: this.extractGoals(name, paragraphs),
        relationships: this.extractRelationships(name, paragraphs),
        characterArc: this.extractCharacterArc(name, paragraphs)
      };
      profiles.push(profile);
    }

    return profiles;
  }

  private async identifyScenes(paragraphs: string[]): Promise<SceneIdentification[]> {
    // 场景识别 - 识别地点、环境、氛围、视觉元素
    const scenes: SceneIdentification[] = [];
    const sceneSegments = this.segmentIntoScenes(paragraphs);

    sceneSegments.forEach((segment, index) => {
      const scene: SceneIdentification = {
        sceneId: `scene_${index + 1}`,
        location: this.extractLocation(segment),
        environment: this.extractEnvironment(segment),
        atmosphere: this.extractAtmosphere(segment),
        timeFlow: this.extractTimeFlow(segment),
        spatialTransition: this.extractSpatialTransition(segment),
        visualElements: {
          keyObjects: this.extractKeyObjects(segment),
          actionDetails: this.extractActionDetails(segment),
          sceneryDescription: this.extractSceneryDescription(segment)
        },
        significance: this.extractSceneSignificance(segment)
      };
      scenes.push(scene);
    });

    return scenes;
  }

  private async analyzeEmotionRhythm(paragraphs: string[]): Promise<EmotionRhythm> {
    // 情感节奏分析 - 紧张度曲线、情绪色调、观众体验
    return {
      tensionCurve: {
        phases: this.calculateTensionPhases(paragraphs)
      },
      emotionalTone: {
        primary: this.determinePrimaryEmotionalTone(paragraphs),
        secondary: this.extractSecondaryEmotions(paragraphs),
        moodTransitions: this.identifyMoodTransitions(paragraphs)
      },
      audienceExperience: {
        laughPoints: this.identifyLaughPoints(paragraphs),
        cryPoints: this.identifyCryPoints(paragraphs),
        excitingPoints: this.identifyExcitingPoints(paragraphs),
        shockingMoments: this.identifyShockingMoments(paragraphs)
      }
    };
  }

  // 以下是辅助方法的具体实现（简化版本，实际应用中可以使用更复杂的NLP技术）

  private extractSceneSettings(paragraphs: string[]): string[] {
    const settings: string[] = [];
    const settingKeywords = ['在', '位于', '坐落', '地方', '城市', '村庄', '森林', '山', '河', '海', '房间', '宫殿'];
    
    paragraphs.forEach(para => {
      settingKeywords.forEach(keyword => {
        if (para.includes(keyword)) {
          settings.push(para.substring(Math.max(0, para.indexOf(keyword) - 10), para.indexOf(keyword) + 50));
        }
      });
    });
    
    return [...new Set(settings)];
  }

  private extractCharacterIntroductions(paragraphs: string[]): string[] {
    const introductions: string[] = [];
    const introKeywords = ['是', '叫做', '名叫', '出现', '登场'];
    
    paragraphs.forEach(para => {
      introKeywords.forEach(keyword => {
        if (para.includes(keyword)) {
          introductions.push(para);
        }
      });
    });
    
    return [...new Set(introductions)];
  }

  private extractTimeline(paragraphs: string[]): string {
    // 简化的时间线提取
    const timeMarkers = paragraphs.filter(para => 
      /\d+年|\d+月|\d+日|春天|夏天|秋天|冬天|早晨|中午|晚上|深夜/.test(para)
    );
    return timeMarkers.join('; ');
  }

  private extractConflicts(paragraphs: string[]): string[] {
    const conflicts: string[] = [];
    const conflictKeywords = ['冲突', '矛盾', '争吵', '战斗', '对抗', '斗争'];
    
    paragraphs.forEach(para => {
      conflictKeywords.forEach(keyword => {
        if (para.includes(keyword)) {
          conflicts.push(para);
        }
      });
    });
    
    return [...new Set(conflicts)];
  }

  private extractPlotProgression(paragraphs: string[]): string[] {
    // 简化的情节进展提取
    return paragraphs.filter((_, index) => index % 3 === 0).slice(0, 5);
  }

  private extractRisingAction(paragraphs: string[]): string[] {
    const risingActions: string[] = [];
    const actionKeywords = ['突然', '忽然', '就在这时', '紧接着', '随后'];
    
    paragraphs.forEach(para => {
      actionKeywords.forEach(keyword => {
        if (para.includes(keyword)) {
          risingActions.push(para);
        }
      });
    });
    
    return [...new Set(risingActions)];
  }

  private extractKeyTurningPoint(paragraphs: string[]): string {
    // 简化的关键转折点提取
    return paragraphs.length > 0 ? paragraphs[Math.floor(paragraphs.length / 2)] : '';
  }

  private extractEmotionalExplosion(paragraphs: string[]): string {
    const emotionalWords = ['激动', '愤怒', '悲伤', '喜悦', '震惊', '绝望'];
    const emotionalParas = paragraphs.filter(para => 
      emotionalWords.some(word => para.includes(word))
    );
    return emotionalParas.length > 0 ? emotionalParas[0] : '';
  }

  private extractPeakMoment(paragraphs: string[]): string {
    // 简化的巅峰时刻提取
    return paragraphs.length > 2 ? paragraphs[2] : '';
  }

  private extractResolutions(paragraphs: string[]): string[] {
    const resolutions: string[] = [];
    const resolutionKeywords = ['解决', '和解', '原谅', '成功', '胜利'];
    
    paragraphs.forEach(para => {
      resolutionKeywords.forEach(keyword => {
        if (para.includes(keyword)) {
          resolutions.push(para);
        }
      });
    });
    
    return [...new Set(resolutions)];
  }

  private extractSuspenseElements(paragraphs: string[]): string[] {
    const suspenseKeywords = ['神秘', '未知', '疑惑', '谜团', '秘密'];
    const suspenseParas = paragraphs.filter(para => 
      suspenseKeywords.some(word => para.includes(word))
    );
    return suspenseParas;
  }

  private extractConclusion(paragraphs: string[]): string {
    return paragraphs.length > 0 ? paragraphs[paragraphs.length - 1] : '';
  }

  private extractCharacterNames(paragraphs: string[]): string[] {
    // 简化的人物名提取（实际应用中应使用更精确的NER）
    const names = new Set<string>();
    paragraphs.forEach(para => {
      // 匹配可能的中文名字
      const chineseNames = para.match(/[一-龥]{2,4}(?=说|道|想|看|听|去|来|的|是|叫)/g);
      if (chineseNames) {
        chineseNames.forEach(name => names.add(name));
      }
    });
    return Array.from(names);
  }

  private determineCharacterRole(name: string, paragraphs: string[]): 'protagonist' | 'antagonist' | 'supporting' | 'minor' {
    let mentionCount = 0;
    paragraphs.forEach(para => {
      const regex = new RegExp(name, 'g');
      const matches = para.match(regex);
      if (matches) mentionCount += matches.length;
    });

    if (mentionCount > 10) return 'protagonist';
    if (mentionCount > 5) return 'supporting';
    if (mentionCount > 2) return 'minor';
    return 'minor';
  }

  private extractPersonalityTraits(name: string, paragraphs: string[]): string[] {
    const traits: string[] = [];
    const traitKeywords = ['勇敢', '聪明', '善良', '邪恶', '狡猾', '温柔', '坚强', '懦弱'];
    
    paragraphs.forEach(para => {
      if (para.includes(name)) {
        traitKeywords.forEach(trait => {
          if (para.includes(trait)) {
            traits.push(trait);
          }
        });
      }
    });
    
    return [...new Set(traits)];
  }

  private extractMotivations(name: string, paragraphs: string[]): string[] {
    const motivations: string[] = [];
    const motivationKeywords = ['想要', '希望', '梦想', '目标', '愿望'];
    
    paragraphs.forEach(para => {
      if (para.includes(name)) {
        motivationKeywords.forEach(keyword => {
          if (para.includes(keyword)) {
            motivations.push(para);
          }
        });
      }
    });
    
    return [...new Set(motivations)];
  }

  private extractGoals(name: string, paragraphs: string[]): string[] {
    // 简化的目标提取
    return this.extractMotivations(name, paragraphs);
  }

  private extractRelationships(name: string, paragraphs: string[]): Array<{characterName: string; relationshipType: string; dynamics: string}> {
    const relationships: Array<{characterName: string; relationshipType: string; dynamics: string}> = [];
    const otherNames = this.extractCharacterNames(paragraphs).filter(n => n !== name);
    
    otherNames.forEach(otherName => {
      paragraphs.forEach(para => {
        if (para.includes(name) && para.includes(otherName)) {
          let relationshipType = 'unknown';
          if (para.includes('朋友')) relationshipType = 'friend';
          else if (para.includes('敌人')) relationshipType = 'enemy';
          else if (para.includes('家人')) relationshipType = 'family';
          
          relationships.push({
            characterName: otherName,
            relationshipType,
            dynamics: para
          });
        }
      });
    });
    
    return relationships;
  }

  private extractCharacterArc(name: string, paragraphs: string[]): {initialState: string; transformation: string; finalState: string} {
    const mentions = paragraphs.filter(para => para.includes(name));
    return {
      initialState: mentions[0] || '',
      transformation: mentions[Math.floor(mentions.length / 2)] || '',
      finalState: mentions[mentions.length - 1] || ''
    };
  }

  private segmentIntoScenes(paragraphs: string[]): string[][] {
    // 简化的场景分割
    const scenes: string[][] = [];
    const sceneSize = Math.max(3, Math.floor(paragraphs.length / 5));
    
    for (let i = 0; i < paragraphs.length; i += sceneSize) {
      scenes.push(paragraphs.slice(i, i + sceneSize));
    }
    
    return scenes;
  }

  private extractLocation(sceneParagraphs: string[]): string {
    const locationKeywords = ['在', '位于', '地方', '城市', '村庄', '森林', '山', '河', '房间'];
    for (const para of sceneParagraphs) {
      for (const keyword of locationKeywords) {
        if (para.includes(keyword)) {
          return para.substring(0, 50);
        }
      }
    }
    return sceneParagraphs[0]?.substring(0, 30) || '';
  }

  private extractEnvironment(sceneParagraphs: string[]): string {
    const envKeywords = ['天气', '气候', '环境', '气氛', '氛围'];
    for (const para of sceneParagraphs) {
      for (const keyword of envKeywords) {
        if (para.includes(keyword)) {
          return para;
        }
      }
    }
    return sceneParagraphs[0] || '';
  }

  private extractAtmosphere(sceneParagraphs: string[]): string {
    const atmosphereKeywords = ['紧张', '轻松', '愉快', '压抑', '温馨', '恐怖'];
    for (const para of sceneParagraphs) {
      for (const keyword of atmosphereKeywords) {
        if (para.includes(keyword)) {
          return keyword;
        }
      }
    }
    return 'neutral';
  }

  private extractTimeFlow(sceneParagraphs: string[]): string {
    const timeKeywords = ['早晨', '中午', '下午', '晚上', '深夜', '黎明', '黄昏'];
    for (const para of sceneParagraphs) {
      for (const keyword of timeKeywords) {
        if (para.includes(keyword)) {
          return keyword;
        }
      }
    }
    return 'unknown';
  }

  private extractSpatialTransition(sceneParagraphs: string[]): string {
    const transitionKeywords = ['来到', '到达', '离开', '前往', '走进', '走出'];
    for (const para of sceneParagraphs) {
      for (const keyword of transitionKeywords) {
        if (para.includes(keyword)) {
          return para;
        }
      }
    }
    return '';
  }

  private extractKeyObjects(sceneParagraphs: string[]): string[] {
    const objects: string[] = [];
    const objectKeywords = ['桌子', '椅子', '书', '剑', '手机', '车', '门', '窗'];
    
    sceneParagraphs.forEach(para => {
      objectKeywords.forEach(obj => {
        if (para.includes(obj)) {
          objects.push(obj);
        }
      });
    });
    
    return [...new Set(objects)];
  }

  private extractActionDetails(sceneParagraphs: string[]): string[] {
    const actions: string[] = [];
    const actionKeywords = ['走', '跑', '跳', '坐', '站', '躺', '拿', '放'];
    
    sceneParagraphs.forEach(para => {
      actionKeywords.forEach(action => {
        if (para.includes(action)) {
          actions.push(para);
        }
      });
    });
    
    return [...new Set(actions)];
  }

  private extractSceneryDescription(sceneParagraphs: string[]): string[] {
    const scenery: string[] = [];
    const sceneryKeywords = ['美丽', '壮观', '荒凉', '繁华', '安静', '热闹'];
    
    sceneParagraphs.forEach(para => {
      sceneryKeywords.forEach(keyword => {
        if (para.includes(keyword)) {
          scenery.push(para);
        }
      });
    });
    
    return [...new Set(scenery)];
  }

  private extractSceneSignificance(sceneParagraphs: string[]): string {
    return sceneParagraphs.length > 0 ? sceneParagraphs[0].substring(0, 100) : '';
  }

  private calculateTensionPhases(paragraphs: string[]): Array<{segment: string; intensity: number; description: string}> {
    const phases: Array<{segment: string; intensity: number; description: string}> = [];
    const segmentSize = Math.max(1, Math.floor(paragraphs.length / 4));
    
    for (let i = 0; i < paragraphs.length; i += segmentSize) {
      const segment = paragraphs.slice(i, i + segmentSize).join(' ');
      const intensity = this.calculateTensityIntensity(segment);
      phases.push({
        segment: `Phase ${Math.floor(i / segmentSize) + 1}`,
        intensity,
        description: segment.substring(0, 50)
      });
    }
    
    return phases;
  }

  private calculateTensityIntensity(text: string): number {
    const tensionWords = ['紧张', '激动', '危险', '恐惧', '愤怒', '冲突'];
    const calmWords = ['平静', '安静', '和谐', '放松', '舒适'];
    
    let tensionScore = 0;
    tensionWords.forEach(word => {
      const regex = new RegExp(word, 'g');
      const matches = text.match(regex);
      if (matches) tensionScore += matches.length * 2;
    });
    
    calmWords.forEach(word => {
      const regex = new RegExp(word, 'g');
      const matches = text.match(regex);
      if (matches) tensionScore -= matches.length;
    });
    
    return Math.max(1, Math.min(10, Math.floor(tensionScore + 5)));
  }

  private determinePrimaryEmotionalTone(paragraphs: string[]): 'comedy' | 'tragedy' | 'passionate' | 'warmth' | 'mixed' {
    const toneCounts = {
      comedy: 0,
      tragedy: 0,
      passionate: 0,
      warmth: 0
    };
    
    const toneKeywords = {
      comedy: ['有趣', '好笑', '幽默', '开心', '快乐'],
      tragedy: ['悲伤', '痛苦', '死亡', '失去', '绝望'],
      passionate: ['热情', '激情', '热烈', '冲动', '激昂'],
      warmth: ['温暖', '温馨', '关爱', '体贴', '柔情']
    };
    
    paragraphs.forEach(para => {
      Object.entries(toneKeywords).forEach(([tone, keywords]) => {
        keywords.forEach(keyword => {
          if (para.includes(keyword)) {
            toneCounts[tone as keyof typeof toneCounts]++;
          }
        });
      });
    });
    
    const maxTone = Object.entries(toneCounts).reduce((a, b) => a[1] > b[1] ? a : b)[0] as keyof typeof toneCounts;
    const totalCount = Object.values(toneCounts).reduce((a, b) => a + b, 0);
    
    if (totalCount === 0) return 'mixed';
    if (toneCounts[maxTone] / totalCount > 0.6) return maxTone;
    return 'mixed';
  }

  private extractSecondaryEmotions(paragraphs: string[]): string[] {
    const emotions: string[] = [];
    const emotionKeywords = ['爱', '恨', '喜', '怒', '哀', '乐', '惧', '惊'];
    
    paragraphs.forEach(para => {
      emotionKeywords.forEach(emotion => {
        if (para.includes(emotion)) {
          emotions.push(emotion);
        }
      });
    });
    
    return [...new Set(emotions)];
  }

  private identifyMoodTransitions(paragraphs: string[]): Array<{from: string; to: string; trigger: string}> {
    // 简化的情绪转换识别
    return [{
      from: 'neutral',
      to: 'excited',
      trigger: 'major event occurs'
    }];
  }

  private identifyLaughPoints(paragraphs: string[]): string[] {
    const laughKeywords = ['笑', '哈哈', '有趣', '好笑'];
    const laughPoints: string[] = [];
    
    paragraphs.forEach(para => {
      laughKeywords.forEach(keyword => {
        if (para.includes(keyword)) {
          laughPoints.push(para);
        }
      });
    });
    
    return laughPoints;
  }

  private identifyCryPoints(paragraphs: string[]): string[] {
    const cryKeywords = ['哭', '流泪', '眼泪', '悲伤'];
    const cryPoints: string[] = [];
    
    paragraphs.forEach(para => {
      cryKeywords.forEach(keyword => {
        if (para.includes(keyword)) {
          cryPoints.push(para);
        }
      });
    });
    
    return cryPoints;
  }

  private identifyExcitingPoints(paragraphs: string[]): string[] {
    const excitingKeywords = ['激动', '兴奋', '刺激', '紧张'];
    const excitingPoints: string[] = [];
    
    paragraphs.forEach(para => {
      excitingKeywords.forEach(keyword => {
        if (para.includes(keyword)) {
          excitingPoints.push(para);
        }
      });
    });
    
    return excitingPoints;
  }

  private identifyShockingMoments(paragraphs: string[]): string[] {
    const shockKeywords = ['震惊', '惊讶', '意外', '突然'];
    const shockingMoments: string[] = [];
    
    paragraphs.forEach(para => {
      shockKeywords.forEach(keyword => {
        if (para.includes(keyword)) {
          shockingMoments.push(para);
        }
      });
    });
    
    return shockingMoments;
  }
}