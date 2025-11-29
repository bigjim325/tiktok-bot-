import React, { useState, useEffect } from 'react';
import { X, ExternalLink, AlertTriangle } from 'lucide-react';

interface AdModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AdModal: React.FC<AdModalProps> = ({ isOpen, onClose }) => {
  const [canClose, setCanClose] = useState(false);
  const [timeLeft, setTimeLeft] = useState(3);

  useEffect(() => {
    if (isOpen) {
      setCanClose(false);
      setTimeLeft(3);
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setCanClose(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-white text-gray-900 w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl animate-bounce-slight relative">
        
        {/* Ad Header */}
        <div className="bg-yellow-400 p-3 flex justify-between items-center">
          <span className="font-bold text-yellow-900 flex items-center gap-2">
            <AlertTriangle size={18} />
            SPONSORED
          </span>
          <button 
            onClick={onClose}
            disabled={!canClose}
            className={`
              rounded-full p-1 transition-all duration-200
              ${canClose 
                ? 'bg-black/20 hover:bg-black/30 text-black cursor-pointer' 
                : 'bg-black/5 text-black/30 cursor-not-allowed'}
            `}
          >
            <X size={20} />
          </button>
        </div>

        {/* Ad Content */}
        <div className="p-6 flex flex-col items-center text-center space-y-4">
          <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg text-white font-bold text-3xl">
            WIN
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-800">You are the 1,000th Visitor!</h3>
            <p className="text-gray-500 text-sm mt-1">
              Click below to claim your free iPhone 15 Pro Max mock prize immediately!
            </p>
          </div>
          
          <button className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transform active:scale-95">
            CLAIM NOW <ExternalLink size={16} />
          </button>
          
          <div className="text-xs text-gray-400">
            {canClose ? "You can close this ad now" : `Reward available in ${timeLeft}s`}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdModal;
