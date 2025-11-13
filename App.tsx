import React, { useState, useEffect, useCallback } from 'react';
import { AppState } from './types';
import AdModal from './components/AdModal';
import { PlayIcon, LoadingSpinnerIcon, CheckCircleIcon, CoinIcon } from './components/icons';
import * as admob from './admob';

interface RewardCardProps {
  title: string;
  description: string;
  isRedeemable: boolean;
  isRedeemed: boolean;
  onRedeem: () => void;
}

const RewardCard: React.FC<RewardCardProps> = ({ title, description, isRedeemable, isRedeemed, onRedeem }) => {
  const isDisabled = !isRedeemable || isRedeemed;
  
  return (
    <div className={`
      bg-gray-800 p-6 rounded-lg border border-gray-700 text-left
      transition-all duration-300 ${isRedeemed ? 'opacity-50' : ''}
    `}>
      <div className="flex items-center mb-2">
        <CoinIcon className="w-8 h-8 text-yellow-400 mr-3" />
        <h3 className="text-xl font-semibold">{title}</h3>
      </div>
      <p className="text-gray-400 mb-4">{description}</p>
      <button
        onClick={onRedeem}
        disabled={isDisabled}
        className={`
          w-full px-6 py-2 font-semibold rounded-lg transition-colors duration-300
          focus:outline-none focus:ring-2 focus:ring-opacity-50
          ${isRedeemed 
            ? 'bg-gray-700 text-gray-400 cursor-default' 
            : isDisabled
              ? 'bg-gray-600 text-gray-500 cursor-not-allowed'
              : 'bg-green-600 hover:bg-green-700 text-white focus:ring-green-500'
          }
        `}
      >
        {isRedeemed ? 'Claimed' : 'Redeem'}
      </button>
    </div>
  );
};

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAdReady, setIsAdReady] = useState(false);
  const [adsWatched, setAdsWatched] = useState(0);
  const [coins, setCoins] = useState(0);
  const [redeemed, setRedeemed] = useState({ four: false, five: false });

  const loadNextAd = useCallback(() => {
    setIsAdReady(false);
    admob.loadRewardedAd().then(() => {
      setIsAdReady(true);
    }).catch(error => {
      console.error("Failed to load ad:", error);
    });
  }, []);

  useEffect(() => {
    admob.initialize().then(() => {
      loadNextAd();
    });
  }, [loadNextAd]);

  const watchAd = useCallback(() => {
    if (appState === AppState.IDLE && isAdReady) {
      setAppState(AppState.LOADING);
      setTimeout(() => {
        setIsModalOpen(true);
        setAppState(AppState.IDLE); 
      }, 1500);
    }
  }, [appState, isAdReady]);

  const handleAdClose = useCallback((rewarded: boolean) => {
    setIsModalOpen(false);
    if (rewarded) {
      setAppState(AppState.REWARDED);
      setAdsWatched(prev => prev + 1);
    } else {
      setAppState(AppState.IDLE);
    }
    loadNextAd();
  }, [loadNextAd]);
  
  const handleRedeem = useCallback((tier: 'four' | 'five') => {
    if (tier === 'four' && adsWatched >= 4 && !redeemed.four) {
      setCoins(prev => prev + 5);
      setRedeemed(prev => ({ ...prev, four: true }));
    }
    if (tier === 'five' && adsWatched >= 5 && !redeemed.five) {
      setCoins(prev => prev + 6);
      setRedeemed(prev => ({ ...prev, five: true }));
    }
  }, [adsWatched, redeemed]);

  useEffect(() => {
    if (appState === AppState.REWARDED) {
      const timer = setTimeout(() => {
        setAppState(AppState.IDLE);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [appState]);

  const renderContent = () => {
    switch (appState) {
      case AppState.REWARDED:
        return (
          <div className="text-center transition-opacity duration-500 animate-fade-in">
            <CheckCircleIcon className="w-20 h-20 text-green-400 mx-auto mb-4" />
            <h1 className="text-4xl md:text-5xl font-bold text-green-300">Thank You!</h1>
            <p className="mt-4 text-lg text-gray-400">Your support means the world to us.</p>
          </div>
        );
      case AppState.IDLE:
      case AppState.LOADING:
      default:
        const isButtonDisabled = appState === AppState.LOADING || !isAdReady;
        return (
          <>
            <div className="text-center transition-opacity duration-500 animate-fade-in">
              <h1 className="text-4xl md:text-5xl font-bold">Support Our App</h1>
              <p className="mt-4 text-lg text-gray-400 max-w-md mx-auto">
                Enjoying the experience? Watch a short ad to support our development and keep features free.
              </p>
              
              <div className="mt-8 flex justify-center items-center space-x-6 sm:space-x-12 bg-gray-900/50 p-4 rounded-xl">
                <div className="text-center">
                  <p className="text-sm font-medium text-gray-400 uppercase tracking-wider">Ads Watched</p>
                  <p className="text-3xl font-bold text-white">{adsWatched}</p>
                </div>
                <div className="border-l border-gray-700 h-10"></div>
                <div className="text-center">
                   <p className="text-sm font-medium text-gray-400 uppercase tracking-wider">Your Coins</p>
                  <div className="flex items-center justify-center space-x-2">
                    <CoinIcon className="w-7 h-7 text-yellow-400" />
                    <p className="text-3xl font-bold text-white">{coins}</p>
                  </div>
                </div>
              </div>

              <button
                onClick={watchAd}
                disabled={isButtonDisabled}
                className={`
                  mt-8 inline-flex items-center justify-center px-8 py-4 
                  font-semibold text-lg text-white rounded-lg shadow-lg
                  transition-all duration-300 ease-in-out
                  transform hover:scale-105
                  focus:outline-none focus:ring-4 focus:ring-blue-500 focus:ring-opacity-50
                  ${isButtonDisabled 
                    ? 'bg-gray-600 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700'
                  }
                `}
              >
                {appState === AppState.LOADING ? (
                  <>
                    <LoadingSpinnerIcon className="w-6 h-6 mr-3" />
                    Starting Ad...
                  </>
                ) : !isAdReady ? (
                  <>
                    <LoadingSpinnerIcon className="w-6 h-6 mr-3" />
                    Loading Ad...
                  </>
                ) : (
                  <>
                    <PlayIcon className="w-6 h-6 mr-3" />
                    Watch Ad to Support
                  </>
                )}
              </button>
            </div>

            <div className="mt-12 w-full border-t border-gray-700 pt-8">
              <h2 className="text-2xl font-bold text-center mb-6">Redeem Rewards</h2>
              <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
                <RewardCard
                  title="5 Coins"
                  description="Watch 4 ads to unlock."
                  isRedeemable={adsWatched >= 4}
                  isRedeemed={redeemed.four}
                  onRedeem={() => handleRedeem('four')}
                />
                <RewardCard
                  title="6 Coins"
                  description="Watch 5 ads to unlock."
                  isRedeemable={adsWatched >= 5}
                  isRedeemed={redeemed.five}
                  onRedeem={() => handleRedeem('five')}
                />
              </div>
            </div>
          </>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-4">
      <main className="w-full max-w-4xl p-8 bg-gray-800/50 rounded-2xl shadow-2xl border border-gray-700 backdrop-blur-sm">
        {renderContent()}
      </main>
      <AdModal isOpen={isModalOpen} onClose={handleAdClose} />
       <footer className="absolute bottom-4 text-gray-500 text-sm">
        <p>Ad Experience Simulator</p>
      </footer>
    </div>
  );
};

export default App;
