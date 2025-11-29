import React, { useState, useRef, useEffect } from 'react';
import { Send, Menu, MoreVertical, Paperclip, Loader2 } from 'lucide-react';
import { Message, MessageType, BotState, VideoMetadata } from './types';
import ChatBubble from './components/ChatBubble';
import AdModal from './components/AdModal';
import { analyzeLink } from './services/gemini';

const App: React.FC = () => {
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      type: MessageType.BOT,
      text: '👋 Hello! Send me a TikTok link and I will download it for you without a watermark.'
    }
  ]);
  const [botState, setBotState] = useState<BotState>(BotState.IDLE);
  const [showAd, setShowAd] = useState(false);
  const [pendingDownload, setPendingDownload] = useState<VideoMetadata | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || botState === BotState.ANALYZING) return;

    const userUrl = inputValue.trim();
    setInputValue('');
    
    // Add user message
    const newUserMsg: Message = {
      id: Date.now().toString(),
      type: MessageType.USER,
      text: userUrl
    };
    setMessages(prev => [...prev, newUserMsg]);
    setBotState(BotState.ANALYZING);

    // Simulate "typing" or analyzing delay slightly before API call for realism
    setTimeout(async () => {
        try {
            // Analyze with Gemini
            const metadata = await analyzeLink(userUrl);
            
            const botResponse: Message = {
              id: (Date.now() + 1).toString(),
              type: MessageType.BOT,
              videoData: metadata,
              isDownloadButton: true,
              text: '📹 Video found!'
            };
            
            setMessages(prev => [...prev, botResponse]);
            setBotState(BotState.IDLE);
        } catch (error) {
            setMessages(prev => [...prev, {
                id: Date.now().toString(),
                type: MessageType.BOT,
                text: "❌ Sorry, I couldn't process that link. Please make sure it's a valid TikTok URL."
            }]);
            setBotState(BotState.ERROR);
        }
    }, 600);
  };

  const handleDownloadClick = (metadata: VideoMetadata) => {
    setPendingDownload(metadata);
    // Trigger the AD Popup
    setShowAd(true);
  };

  const handleAdClose = () => {
    setShowAd(false);
    if (pendingDownload) {
      startSimulatedDownload(pendingDownload);
    }
  };

  const startSimulatedDownload = (metadata: VideoMetadata) => {
    setBotState(BotState.DOWNLOADING);
    
    const progressMsgId = Date.now().toString();
    setMessages(prev => [...prev, {
      id: progressMsgId,
      type: MessageType.BOT,
      text: '⬇️ Downloading... 0%'
    }]);

    let progress = 0;
    const interval = setInterval(() => {
      progress += 20;
      
      if (progress >= 100) {
        clearInterval(interval);
        setBotState(BotState.COMPLETED);
        
        // Update the "Downloading" message to "Completed"
        setMessages(prev => prev.map(msg => 
          msg.id === progressMsgId 
            ? { ...msg, text: `✅ Download Complete!\n"${metadata.title}" has been saved to your gallery.` } 
            : msg
        ));
        setPendingDownload(null);
      } else {
        // Update progress
        setMessages(prev => prev.map(msg => 
          msg.id === progressMsgId 
            ? { ...msg, text: `⬇️ Downloading... ${progress}%` } 
            : msg
        ));
      }
    }, 500);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-950 text-white max-w-md mx-auto shadow-2xl overflow-hidden relative border-x border-gray-800">
      
      {/* Header */}
      <header className="bg-gray-900 p-4 flex items-center justify-between border-b border-gray-800 z-10">
        <div className="flex items-center gap-3">
           <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-cyan-400 flex items-center justify-center text-white font-bold text-lg shadow-lg">
             TB
           </div>
           <div>
             <h1 className="font-bold text-lg leading-tight">TikDown Bot</h1>
             <p className="text-xs text-blue-400">bot</p>
           </div>
        </div>
        <div className="flex gap-4 text-gray-400">
          <MoreVertical size={24} className="cursor-pointer hover:text-white" />
        </div>
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto p-4 bg-gray-950 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gray-900 via-gray-950 to-black">
        <div className="space-y-2">
            <div className="text-center text-xs text-gray-600 mb-6 font-mono">
              TODAY
            </div>
            {messages.map((msg) => (
              <ChatBubble 
                key={msg.id} 
                message={msg} 
                onDownloadClick={handleDownloadClick}
              />
            ))}
            {botState === BotState.ANALYZING && (
               <div className="flex items-center gap-2 text-gray-500 text-sm ml-2 animate-pulse">
                 <Loader2 size={16} className="animate-spin" /> Analyzing link...
               </div>
            )}
            <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <footer className="bg-gray-900 p-3 pb-6 border-t border-gray-800">
        <div className="flex items-end gap-2 bg-gray-800 p-2 rounded-2xl border border-gray-700 focus-within:border-blue-500 transition-colors">
            <button className="p-2 text-gray-400 hover:text-white transition-colors">
                <Paperclip size={22} />
            </button>
            <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Paste TikTok link here..."
                className="flex-1 bg-transparent border-0 focus:ring-0 text-white placeholder-gray-500 resize-none max-h-32 min-h-[44px] py-2.5"
                rows={1}
                style={{ height: 'auto' }}
            />
            <button 
                onClick={handleSendMessage}
                disabled={!inputValue.trim() || botState === BotState.ANALYZING}
                className={`
                    p-3 rounded-full flex-shrink-0 transition-all duration-200
                    ${inputValue.trim() 
                        ? 'bg-blue-500 text-white hover:bg-blue-600 shadow-lg shadow-blue-500/30' 
                        : 'bg-gray-700 text-gray-500 cursor-not-allowed'}
                `}
            >
                {botState === BotState.ANALYZING ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
            </button>
        </div>
      </footer>

      {/* Ad Popup */}
      <AdModal isOpen={showAd} onClose={handleAdClose} />
      
    </div>
  );
};

export default App;
