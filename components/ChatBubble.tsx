import React from 'react';
import { Message, MessageType, VideoMetadata } from '../types';
import { Download, Play, Eye, Clock, Bot, User } from 'lucide-react';

interface ChatBubbleProps {
  message: Message;
  onDownloadClick?: (metadata: VideoMetadata) => void;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ message, onDownloadClick }) => {
  const isBot = message.type === MessageType.BOT;

  return (
    <div className={`flex w-full mb-4 ${isBot ? 'justify-start' : 'justify-end'}`}>
      <div className={`flex max-w-[85%] md:max-w-[70%] ${isBot ? 'flex-row' : 'flex-row-reverse'}`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${isBot ? 'bg-blue-500 mr-2' : 'bg-green-500 ml-2'}`}>
          {isBot ? <Bot size={18} /> : <User size={18} />}
        </div>

        {/* Message Content */}
        <div 
          className={`
            relative p-3 rounded-2xl text-sm shadow-md
            ${isBot 
              ? 'bg-gray-800 text-gray-100 rounded-tl-none' 
              : 'bg-blue-600 text-white rounded-tr-none'}
          `}
        >
          {message.text && <p className="leading-relaxed whitespace-pre-wrap">{message.text}</p>}

          {/* Video Preview Card */}
          {message.videoData && (
            <div className="mt-3 bg-gray-900 rounded-xl overflow-hidden border border-gray-700 max-w-sm">
              <div className="relative h-48 bg-gray-800">
                <img 
                  src={message.videoData.thumbnailUrl} 
                  alt="Video thumbnail" 
                  className="w-full h-full object-cover opacity-80"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                    <Play size={20} className="fill-white text-white ml-1" />
                  </div>
                </div>
                <div className="absolute bottom-2 right-2 bg-black/60 px-2 py-0.5 rounded text-xs font-mono">
                   {message.videoData.duration}
                </div>
              </div>
              
              <div className="p-3">
                <h4 className="font-bold text-white truncate">{message.videoData.title}</h4>
                <div className="flex items-center gap-3 mt-1 text-gray-400 text-xs">
                  <span>{message.videoData.author}</span>
                  <span className="flex items-center gap-1"><Eye size={12} /> {message.videoData.views}</span>
                </div>
                
                {message.isDownloadButton && (
                  <button 
                    onClick={() => onDownloadClick && onDownloadClick(message.videoData!)}
                    className="mt-3 w-full bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 active:scale-95"
                  >
                    <Download size={16} />
                    Download No Watermark
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatBubble;
