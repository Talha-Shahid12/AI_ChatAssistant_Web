
export enum MessageSender {
  USER = 'user',
  ASSISTANT = 'assistant'
}

export enum MessageType {
  TEXT = 'text',
  IMAGE = 'image',
  AUDIO = 'audio'
}

export interface ChatMessage {
  id: string;
  sender: MessageSender;
  type: MessageType;
  content: string;
  timestamp: string;
}

export enum ChatStep {
  FIRST_NAME = 'FIRST_NAME',
  LAST_NAME = 'LAST_NAME',
  UPLOAD_ID = 'UPLOAD_ID',
  TAKE_SELFIE = 'SELFIE',
  COMPLETE = 'COMPLETE'
}

export interface ChatSession {
  sessionId: string;
  currentStep: ChatStep;
  messages: ChatMessage[];
}
