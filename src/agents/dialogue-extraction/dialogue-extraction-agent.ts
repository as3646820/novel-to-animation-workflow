import { BaseAgent, AgentConfig, AgentMessage } from '../../core/base-agent';

interface DialogueLine {
  id: string;
  character: string;
  text: string;
  sceneId: string;
  lineNumber: number;
  timing: {
    startTime: number; // 秒
    endTime: number; // 秒
    duration: number; // 秒
  };
  emotionalContext: {
    primary: string;
    intensity: number; // 1-10
    subtext?: string;
  };
  voiceDirection: {
    tone: string;
    pace: 'slow' | 'normal' | 'fast';
    volume: 'soft' | 'normal' | 'loud';
    pauses: number[]; // 暂停位置（毫秒）
  };
  metadata: {
    wordCount: number;
    difficulty: 'easy' | 'medium' | 'hard';
    recordingNotes: string[];
  };
}

interface EmotionalTag {
  emotion: string;
  confidence: number; // 0-1
  triggers: string[]; // 触发此情感的词汇或情境
}

interface CharacterAssignment {
  characterName: string;
  dialogueCount: number;
  totalDuration: number; // 秒
  emotionalRange: string[];
  voiceProfile: {
    pitch: 'low' | 'medium' | 'high';
    timbre: string;
    characteristics: string[];
  };
  consistencyNotes: string[];
}

interface ExtractionMetadata {
  totalDialogues: number;
  totalDuration: number; // 秒
  characterDistribution: Record<string, number>;
  emotionalDistribution: Record<string, number>;
  formatStandard: string;
  extractionQuality: {
    completeness: number; // 0-1
    accuracy: number; // 0-1
    consistency: number; // 0-1
  };
  recommendations: string[];
}

export class DialogueExtractionAgent extends BaseAgent {
  constructor(config: any) {
    super(config);
  }

  protected processMessage(message: AgentMessage): void {
    this.logger.info(`Processing message in Dialogue Extraction Agent: ${message.type}`);
  }

  public async execute(input: any): Promise<any> {
    this.logger.info('Executing dialogue extraction');
    
    const { revisedScript, formatRequirements, characterProfiles, sceneIdentifications } = input;
    
    if (!revisedScript) {
      throw new Error('Missing required input: revisedScript');
    }

    try {
      this.logger.info('Starting dialogue extraction process');
      
      // 解析剧本中的对话
      const rawDialogues = this.parseDialoguesFromScript(revisedScript);
      
      // 标准化格式
      const standardizedDialogues = this.standardizeDialogueFormat(rawDialogues, formatRequirements);
      
      // 添加时间和情感上下文
      const enrichedDialogues = await this.enrichDialoguesWithContext(
        standardizedDialogues,
        characterProfiles,
        sceneIdentifications
      );
      
      // 生成语音指导
      const dialoguesWithDirection = this.addVoiceDirection(enrichedDialogues);
      
      // 分类和组织对话
      const organizedDialogues = this.organizeByCharacter(dialoguesWithDirection);
      
      // 生成情感标签
      const emotionalTags = this.generateEmotionalTags(dialoguesWithDirection);
      
      // 创建角色分配信息
      const characterAssignments = this.createCharacterAssignments(organizedDialogues, characterProfiles);
      
      // 生成提取元数据
      const metadata = this.generateExtractionMetadata(dialoguesWithDirection, characterAssignments);
      
      // 质量验证
      this.validateExtractionQuality(dialoguesWithDirection, metadata);

      const result = {
        dialogues: dialoguesWithDirection,
        emotionalTags,
        characterAssignments,
        metadata
      };

      this.logger.info(`Dialogue extraction completed. Extracted ${dialoguesWithDirection.length} dialogue lines`);
      
      return result;
      
    } catch (error) {
      this.logger.error('Error during dialogue extraction', error);
      throw new Error(`Dialogue extraction failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private parseDialoguesFromScript(script: string): any[] {
    const dialogues: any[] = [];
    const lines = script.split('\n');
    let currentScene = 'unknown';
    let lineNumber = 0;

    for (const line of lines) {
      lineNumber++;
      const trimmedLine = line.trim();
      
      // 识别场景标识
      if (trimmedLine.startsWith('[场景') || trimmedLine.startsWith('场景')) {
        currentScene = this.extractSceneId(trimmedLine);
        continue;
      }

      // 识别对话行
      const dialogueMatch = trimmedLine.match(/^([^：:]+)[：:](.+)$/);
      if (dialogueMatch) {
        const [, character, text] = dialogueMatch;
        dialogues.push({
          character: character.trim(),
          text: text.trim(),
          sceneId: currentScene,
          lineNumber,
          originalLine: trimmedLine
        });
      }
    }

    return dialogues;
  }

  private extractSceneId(sceneLine: string): string {
    const match = sceneLine.match(/(?:\[场景|场景)([^:\]]+)/);
    return match ? match[1].trim() : 'unknown';
  }

  private standardizeDialogueFormat(dialogues: any[], formatRequirements?: any): DialogueLine[] {
    const standardized: DialogueLine[] = [];
    
    dialogues.forEach((dialogue, index) => {
      const standardizedLine: DialogueLine = {
        id: `dialogue_${index + 1}`,
        character: dialogue.character,
        text: dialogue.text,
        sceneId: dialogue.sceneId,
        lineNumber: dialogue.lineNumber,
        timing: this.calculateBasicTiming(dialogue.text),
        emotionalContext: {
          primary: 'neutral',
          intensity: 5
        },
        voiceDirection: {
          tone: 'neutral',
          pace: 'normal',
          volume: 'normal',
          pauses: []
        },
        metadata: {
          wordCount: dialogue.text.split(/\s+/).length,
          difficulty: this.assessDifficulty(dialogue.text),
          recordingNotes: []
        }
      };

      // 应用格式要求
      if (formatRequirements) {
        this.applyFormatRequirements(standardizedLine, formatRequirements);
      }

      standardized.push(standardizedLine);
    });

    return standardized;
  }

  private calculateBasicTiming(text: string): { startTime: number; endTime: number; duration: number } {
    // 基于字数的简单时长估算
    const wordsPerSecond = 3; // 平均每秒3个字
    const duration = Math.ceil(text.length / wordsPerSecond);
    
    return {
      startTime: 0, // 将在后续步骤中计算
      endTime: duration,
      duration
    };
  }

  private assessDifficulty(text: string): 'easy' | 'medium' | 'hard' {
    const complexChars = text.match(/[^一-龥\w\s，。！？、；：""''（）【】]/g) || [];
    const longWords = text.match(/[一-龥]{4,}/g) || [];
    
    const complexityScore = complexChars.length + longWords.length;
    
    if (complexityScore <= 2) return 'easy';
    if (complexityScore <= 5) return 'medium';
    return 'hard';
  }

  private applyFormatRequirements(dialogue: DialogueLine, requirements: any): void {
    if (requirements.style === 'cinematic') {
      dialogue.voiceDirection.pace = 'normal';
      dialogue.metadata.recordingNotes.push('适合电影化表达');
    } else if (requirements.style === 'theatrical') {
      dialogue.voiceDirection.volume = 'loud';
      dialogue.metadata.recordingNotes.push('舞台剧风格，需要更强的表现力');
    }

    if (requirements.emphasis === 'emotional') {
      dialogue.emotionalContext.intensity = Math.min(10, dialogue.emotionalContext.intensity + 2);
    }
  }

  private async enrichDialoguesWithContext(
    dialogues: DialogueLine[],
    characterProfiles?: any[],
    sceneIdentifications?: any[]
  ): Promise<DialogueLine[]> {
    const enriched = [...dialogues];

    // 为每个对话添加连续的时间轴
    let currentTime = 0;
    enriched.forEach(dialogue => {
      dialogue.timing.startTime = currentTime;
      dialogue.timing.endTime = currentTime + dialogue.timing.duration;
      currentTime = dialogue.timing.endTime + 1; // 1秒间隔
    });

    // 分析情感上下文
    enriched.forEach(dialogue => {
      dialogue.emotionalContext = this.analyzeEmotionalContext(dialogue.text);
    });

    // 根据角色档案调整语音方向
    if (characterProfiles) {
      enriched.forEach(dialogue => {
        const characterProfile = characterProfiles.find(profile => profile.name === dialogue.character);
        if (characterProfile) {
          dialogue.voiceDirection = this.adjustVoiceDirectionForCharacter(
            dialogue.voiceDirection,
            characterProfile
          );
        }
      });
    }

    // 根据场景信息调整情感强度
    if (sceneIdentifications) {
      enriched.forEach(dialogue => {
        const scene = sceneIdentifications.find(s => s.sceneId === dialogue.sceneId);
        if (scene) {
          dialogue.emotionalContext.intensity = this.adjustIntensityForScene(
            dialogue.emotionalContext.intensity,
            scene
          );
        }
      });
    }

    return enriched;
  }

  private analyzeEmotionalContext(text: string): { primary: string; intensity: number; subtext?: string } {
    const emotionKeywords = {
      angry: ['生气', '愤怒', '恼火', '气愤', '暴怒'],
      happy: ['高兴', '开心', '快乐', '愉快', '欣喜'],
      sad: ['悲伤', '难过', '伤心', '痛苦', '忧伤'],
      excited: ['激动', '兴奋', '振奋', '热情', '澎湃'],
      calm: ['平静', '冷静', '淡定', '从容', '安宁'],
      worried: ['担心', '忧虑', '焦虑', '不安', '紧张'],
      surprised: ['惊讶', '意外', '震惊', '吃惊', '诧异']
    };

    let maxScore = 0;
    let primaryEmotion = 'neutral';

    Object.entries(emotionKeywords).forEach(([emotion, keywords]) => {
      const score = keywords.reduce((count, keyword) => {
        const regex = new RegExp(keyword, 'g');
        const matches = text.match(regex);
        return count + (matches ? matches.length : 0);
      }, 0);

      if (score > maxScore) {
        maxScore = score;
        primaryEmotion = emotion;
      }
    });

    const intensity = Math.min(10, Math.max(1, 5 + maxScore));

    return {
      primary: primaryEmotion,
      intensity,
      subtext: maxScore > 0 ? `检测到${maxScore}个情感关键词` : undefined
    };
  }

  private adjustVoiceDirectionForCharacter(direction: any, characterProfile: any): any {
    const adjusted = { ...direction };

    // 根据角色性格调整语调
    if (characterProfile.personality?.includes('温和')) {
      adjusted.tone = 'gentle';
      adjusted.pace = 'slow';
    } else if (characterProfile.personality?.includes('急躁')) {
      adjusted.tone = 'urgent';
      adjusted.pace = 'fast';
    } else if (characterProfile.personality?.includes('威严')) {
      adjusted.volume = 'loud';
      adjusted.pace = 'slow';
    }

    return adjusted;
  }

  private adjustIntensityForScene(currentIntensity: number, scene: any): number {
    // 根据场景氛围调整情感强度
    if (scene.atmosphere?.includes('紧张')) {
      return Math.min(10, currentIntensity + 2);
    } else if (scene.atmosphere?.includes('轻松')) {
      return Math.max(1, currentIntensity - 1);
    }
    return currentIntensity;
  }

  private addVoiceDirection(dialogues: DialogueLine[]): DialogueLine[] {
    return dialogues.map(dialogue => {
      const enhanced = { ...dialogue };
      
      // 根据文本内容添加暂停
      enhanced.voiceDirection.pauses = this.calculatePauses(dialogue.text);
      
      // 添加录制注意事项
      enhanced.metadata.recordingNotes.push(...this.generateRecordingNotes(dialogue));
      
      return enhanced;
    });
  }

  private calculatePauses(text: string): number[] {
    const pauses: number[] = [];
    const chars = text.split('');
    let position = 0;

    chars.forEach((char, index) => {
      position += char.length;
      
      // 在标点符号后添加暂停
      if ('，。！？；：'.includes(char)) {
        pauses.push(position * 200); // 毫秒
      }
    });

    return pauses;
  }

  private generateRecordingNotes(dialogue: DialogueLine): string[] {
    const notes: string[] = [];
    
    if (dialogue.metadata.difficulty === 'hard') {
      notes.push('注意发音准确性，建议多次练习');
    }
    
    if (dialogue.emotionalContext.intensity >= 8) {
      notes.push('情感强烈，注意控制呼吸和声音稳定性');
    }
    
    if (dialogue.timing.duration > 10) {
      notes.push('长句，注意气息控制和节奏把握');
    }
    
    if (dialogue.voiceDirection.pace === 'fast') {
      notes.push('快节奏表达，保持清晰度');
    }

    return notes;
  }

  private organizeByCharacter(dialogues: DialogueLine[]): Record<string, DialogueLine[]> {
    const organized: Record<string, DialogueLine[]> = {};
    
    dialogues.forEach(dialogue => {
      if (!organized[dialogue.character]) {
        organized[dialogue.character] = [];
      }
      organized[dialogue.character].push(dialogue);
    });

    return organized;
  }

  private generateEmotionalTags(dialogues: DialogueLine[]): EmotionalTag[] {
    const emotionCounts: Record<string, { count: number; examples: string[] }> = {};

    dialogues.forEach(dialogue => {
      const emotion = dialogue.emotionalContext.primary;
      if (!emotionCounts[emotion]) {
        emotionCounts[emotion] = { count: 0, examples: [] };
      }
      emotionCounts[emotion].count++;
      if (emotionCounts[emotion].examples.length < 3) {
        emotionCounts[emotion].examples.push(dialogue.text.substring(0, 50));
      }
    });

    const totalDialogues = dialogues.length;
    
    return Object.entries(emotionCounts).map(([emotion, data]) => ({
      emotion,
      confidence: data.count / totalDialogues,
      triggers: data.examples
    }));
  }

  private createCharacterAssignments(
    organizedDialogues: Record<string, DialogueLine[]>,
    characterProfiles?: any[]
  ): CharacterAssignment[] {
    return Object.entries(organizedDialogues).map(([characterName, dialogues]) => {
      const characterProfile = characterProfiles?.find(profile => profile.name === characterName);
      
      const totalDuration = dialogues.reduce((sum, d) => sum + d.timing.duration, 0);
      const emotionalRange = [...new Set(dialogues.map(d => d.emotionalContext.primary))];
      
      return {
        characterName,
        dialogueCount: dialogues.length,
        totalDuration,
        emotionalRange,
        voiceProfile: this.determineVoiceProfile(characterName, characterProfile),
        consistencyNotes: this.generateConsistencyNotes(dialogues, characterProfile)
      };
    });
  }

  private determineVoiceProfile(characterName: string, characterProfile?: any): any {
    const profile = {
      pitch: 'medium' as 'low' | 'medium' | 'high',
      timbre: 'clear',
      characteristics: [] as string[]
    };

    if (characterProfile) {
      if (characterProfile.age === 'elderly') {
        profile.pitch = 'low';
        profile.timbre = 'deep';
      } else if (characterProfile.age === 'child') {
        profile.pitch = 'high';
        profile.timbre = 'bright';
      }

      if (characterProfile.gender === 'male') {
        profile.characteristics.push('masculine');
      } else if (characterProfile.gender === 'female') {
        profile.characteristics.push('feminine');
      }
    }

    return profile;
  }

  private generateConsistencyNotes(dialogues: DialogueLine[], characterProfile?: any): string[] {
    const notes: string[] = [];
    
    // 检查情感一致性
    const emotions = dialogues.map(d => d.emotionalContext.primary);
    const uniqueEmotions = [...new Set(emotions)];
    
    if (uniqueEmotions.length > 5) {
      notes.push('角色情感变化较大，注意表演层次感');
    }

    // 检查语速一致性
    const paces = dialogues.map(d => d.voiceDirection.pace);
    const paceVariety = [...new Set(paces)];
    
    if (paceVariety.length === 1) {
      notes.push('语速较为一致，可根据情境适当调整');
    }

    return notes;
  }

  private generateExtractionMetadata(
    dialogues: DialogueLine[],
    characterAssignments: CharacterAssignment[]
  ): ExtractionMetadata {
    const totalDuration = dialogues.reduce((sum, d) => sum + d.timing.duration, 0);
    const characterDistribution: Record<string, number> = {};
    const emotionalDistribution: Record<string, number> = {};

    // 计算角色分布
    characterAssignments.forEach(assignment => {
      characterDistribution[assignment.characterName] = assignment.dialogueCount;
    });

    // 计算情感分布
    dialogues.forEach(dialogue => {
      const emotion = dialogue.emotionalContext.primary;
      emotionalDistribution[emotion] = (emotionalDistribution[emotion] || 0) + 1;
    });

    return {
      totalDialogues: dialogues.length,
      totalDuration,
      characterDistribution,
      emotionalDistribution,
      formatStandard: 'cinematic_voice_production',
      extractionQuality: {
        completeness: this.assessCompleteness(dialogues),
        accuracy: this.assessAccuracy(dialogues),
        consistency: this.assessConsistency(dialogues)
      },
      recommendations: this.generateRecommendations(dialogues, characterAssignments)
    };
  }

  private assessCompleteness(dialogues: DialogueLine[]): number {
    // 评估对话提取的完整性
    const expectedElements = ['character', 'text', 'timing', 'emotion'] as const;
    const completeDialogues = dialogues.filter(d => 
      expectedElements.every(element => {
        switch (element) {
          case 'character': return !!d.character;
          case 'text': return !!d.text;
          case 'timing': return !!d.timing;
          case 'emotion': return !!d.emotionalContext;
          default: return false;
        }
      })
    );
    
    return completeDialogues.length / dialogues.length;
  }

  private assessAccuracy(dialogues: DialogueLine[]): number {
    // 评估时间计算的准确性
    let accurateTimings = 0;
    
    dialogues.forEach(dialogue => {
      const estimatedDuration = dialogue.text.length / 3; // 每秒3字
      const actualDuration = dialogue.timing.duration;
      
      if (Math.abs(estimatedDuration - actualDuration) <= 2) {
        accurateTimings++;
      }
    });
    
    return accurateTimings / dialogues.length;
  }

  private assessConsistency(dialogues: DialogueLine[]): number {
    // 评估角色一致性
    const characterVoices: Record<string, Set<string>> = {};
    
    dialogues.forEach(dialogue => {
      if (!characterVoices[dialogue.character]) {
        characterVoices[dialogue.character] = new Set();
      }
      characterVoices[dialogue.character].add(dialogue.voiceDirection.tone);
    });

    const consistentCharacters = Object.values(characterVoices).filter(tones => tones.size <= 3).length;
    const totalCharacters = Object.keys(characterVoices).length;
    
    return totalCharacters > 0 ? consistentCharacters / totalCharacters : 1;
  }

  private generateRecommendations(dialogues: DialogueLine[], assignments: CharacterAssignment[]): string[] {
    const recommendations: string[] = [];
    
    // 基于总时长的建议
    const avgDuration = dialogues.reduce((sum, d) => sum + d.timing.duration, 0) / dialogues.length;
    if (avgDuration > 8) {
      recommendations.push('平均对话较长，考虑精简或分段录制');
    } else if (avgDuration < 2) {
      recommendations.push('对话较短，注意表达的完整性');
    }

    // 基于角色分布的建议
    const maxDialogues = Math.max(...assignments.map(a => a.dialogueCount));
    const minDialogues = Math.min(...assignments.map(a => a.dialogueCount));
    if (maxDialogues > minDialogues * 3) {
      recommendations.push('角色对话分布不均衡，考虑调整剧本');
    }

    // 基于情感多样性的建议
    const emotions = new Set(dialogues.map(d => d.emotionalContext.primary));
    if (emotions.size < 3) {
      recommendations.push('情感表达较为单一，可增加情感层次');
    }

    return recommendations;
  }

  private validateExtractionQuality(dialogues: DialogueLine[], metadata: ExtractionMetadata): void {
    const qualityThreshold = 0.8;
    
    if (metadata.extractionQuality.completeness < qualityThreshold) {
      this.logger.warn('Dialogue extraction completeness below threshold');
    }
    
    if (metadata.extractionQuality.accuracy < qualityThreshold) {
      this.logger.warn('Dialogue extraction accuracy below threshold');
    }
    
    if (metadata.extractionQuality.consistency < qualityThreshold) {
      this.logger.warn('Dialogue extraction consistency below threshold');
    }

    this.logger.info('Extraction quality validation completed');
  }
}