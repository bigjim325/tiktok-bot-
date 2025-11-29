export enum MessageType {
  USER = 'USER',
  BOT = 'BOT',
}

export enum BotState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  READY_TO_DOWNLOAD = 'READY_TO_DOWNLOAD',
  DOWNLOADING = 'DOWNLOADING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export interface VideoMetadata {
  title: string;
  author: string;
  views: string;
  duration: string;
  thumbnailUrl: string;
}

export interface Message {
  id: string;
  type: MessageType;
  text?: string;
  videoData?: VideoMetadata;
  isDownloadButton?: boolean;
}
