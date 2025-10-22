import { EventEmitter } from 'events';
import { v4 as uuidv4 } from 'uuid';
import winston from 'winston';

export interface AgentMessage {
  id: string;
  sender: string;
  receiver: string;
  type: 'request' | 'response' | 'notification';
  payload: any;
  timestamp: Date;
}

export interface AgentConfig {
  id: string;
  name: string;
  role: string;
  capabilities: string[];
}

export abstract class BaseAgent extends EventEmitter {
  protected config: AgentConfig;
  protected logger: winston.Logger;
  private messageQueue: AgentMessage[] = [];

  constructor(config: AgentConfig) {
    super();
    this.config = config;
    this.logger = winston.createLogger({
      level: 'info',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.label({ label: config.name }),
        winston.format.printf(({ timestamp, label, level, message }) => {
          return `${timestamp} [${label}] ${level}: ${message}`;
        })
      ),
      transports: [
        new winston.transports.Console()
      ]
    });
  }

  public getId(): string {
    return this.config.id;
  }

  public getName(): string {
    return this.config.name;
  }

  public getRole(): string {
    return this.config.role;
  }

  public getCapabilities(): string[] {
    return this.config.capabilities;
  }

  public sendMessage(receiver: string, type: AgentMessage['type'], payload: any): void {
    const message: AgentMessage = {
      id: uuidv4(),
      sender: this.config.id,
      receiver,
      type,
      payload,
      timestamp: new Date()
    };

    this.logger.info(`Sending message to ${receiver}`, { messageId: message.id, type });
    this.emit('message-sent', message);
  }

  public receiveMessage(message: AgentMessage): void {
    this.logger.info(`Received message from ${message.sender}`, { messageId: message.id, type: message.type });
    
    if (message.receiver !== this.config.id && message.receiver !== 'broadcast') {
      this.logger.warn(`Message not intended for this agent`, { intendedReceiver: message.receiver });
      return;
    }

    this.processMessage(message);
  }

  protected abstract processMessage(message: AgentMessage): void;

  public abstract execute(input: any): Promise<any>;

  protected queueMessage(message: AgentMessage): void {
    this.messageQueue.push(message);
  }

  protected getNextMessage(): AgentMessage | null {
    return this.messageQueue.shift() || null;
  }

  public getMessageQueueLength(): number {
    return this.messageQueue.length;
  }
}