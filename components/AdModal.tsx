import React, { useState, useEffect, useRef } from 'react';
import { XMarkIcon } from './icons';

interface AdModalProps {
  isOpen: boolean;
  onClose: (rewarded: boolean) => void;
}

const AD_DURATION = 5;

const AdModal: React.FC<AdModalProps> = ({ isOpen, onClose }) => {
  const [countdown, setCountdown] = useState(AD_DURATION);
  const [isComplete, setIsComplete] = useState(false);
  // Fix: Changed NodeJS.Timeout to number for browser compatibility.
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      setCountdown(AD_DURATION);
      setIsComplete(false);
      
      timerRef.current = window.setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            if(timerRef.current) clearInterval(timerRef.current);
            setIsComplete(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
        if(timerRef.current) clearInterval(timerRef.current);
    }
    
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isComplete) {
      const autoCloseTimer = setTimeout(() => {
        onClose(true);
      }, 1500);

      return () => clearTimeout(autoCloseTimer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isComplete]);

  if (!isOpen) return null;

  const progress = ((AD_DURATION - countdown) / AD_DURATION) * 100;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4 animate-fade-in"
      aria-modal="true"
      role="dialog"
    >
      <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-3xl overflow-hidden border border-gray-700">
        <div className="relative">
          <img 
            src={`https://picsum.photos/seed/${Math.random()}/1280/720`}
            alt="Advertisement"
            className="w-full h-auto object-cover"
          />
          <div className="absolute bottom-0 left-0 w-full h-2 bg-gray-600">
            <div 
              className="h-full bg-blue-500 transition-all duration-1000 ease-linear"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <div className="absolute top-2 right-2 flex items-center space-x-2">
            <div className="text-sm px-3 py-1 bg-black bg-opacity-60 rounded-full">
              {isComplete ? "Reward granted! Thank you." : "Watch until the end to receive your reward."}
            </div>
            <button
              onClick={() => isComplete && onClose(true)}
              disabled={!isComplete}
              className={`
                w-10 h-10 flex items-center justify-center font-bold rounded-full
                transition-colors duration-300
                ${isComplete
                  ? 'bg-black bg-opacity-60 text-white hover:bg-opacity-80'
                  : 'bg-black bg-opacity-60 text-gray-400 cursor-not-allowed'
                }
              `}
              aria-label={isComplete ? "Close ad" : `Ad closes in ${countdown} seconds`}
            >
              {isComplete ? <XMarkIcon className="w-6 h-6" /> : countdown}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdModal;
