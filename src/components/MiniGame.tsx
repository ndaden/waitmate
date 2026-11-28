import { useState, useEffect } from 'react';
import { Clock, GripHorizontal, Gamepad2, X, ArrowLeft, Headphones, Pin, Newspaper } from 'lucide-react';
import { invoke } from '@tauri-apps/api/core';
import { GameStats, StartPayload } from '../types';
import { SnakeGame } from './SnakeGame';
import { YouTubePlayer } from './YouTubePlayer';
import { NewsReader } from './NewsReader';

interface MiniGameProps {
  stats: GameStats;
  startPayload: StartPayload | null;
  keepOpen?: boolean;
  onToggleKeepOpen?: () => void;
  onClose: () => void;
}

type ActiveView = 'hub' | 'snake' | 'youtube' | 'news';

export const MiniGame: React.FC<MiniGameProps> = ({
  stats,
  startPayload,
  keepOpen = false,
  onToggleKeepOpen,
  onClose,
}) => {
  const [view, setView] = useState<ActiveView>('hub');
  const [snakeHighScore, setSnakeHighScore] = useState<number>(0);

  useEffect(() => {
    const savedSnake = localStorage.getItem('waitmate_snake_highscore');
    if (savedSnake) setSnakeHighScore(parseInt(savedSnake, 10));
  }, [view]);

  const handleHeaderMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0) {
      try {
        invoke('start_dragging');
      } catch (err) {
        console.warn('start_dragging error:', err);
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="w-80 bit-panel p-3 select-none">
      {/* Terminal Status Bar Header */}
      <div
        onMouseDown={handleHeaderMouseDown}
        className="flex items-center justify-between border-b border-dashed border-[#313244] pb-2 mb-2.5 cursor-grab active:cursor-grabbing"
      >
        <div className="flex items-center space-x-1.5 min-w-0">
          {view !== 'hub' && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setView('hub');
              }}
              className="keycap-sm p-1 cursor-pointer"
              title="Back to Hub"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          )}

          <div className="flex items-center space-x-1.5 px-2 py-0.5 rounded-lg bg-[#181825] border border-[#313244] min-w-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#a6e3a1] wm-anim-dot flex-shrink-0" />
            <span className="text-[11px] font-mono font-bold text-[#cba6f7] truncate max-w-[96px]">
              {`>_ ${startPayload?.model || 'AI'}`}
            </span>
          </div>

          <GripHorizontal className="w-3 h-3 text-[#6c7086] flex-shrink-0" />
        </div>

        <div className="flex items-center space-x-1.5 flex-shrink-0">
          {onToggleKeepOpen && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleKeepOpen();
              }}
              className={`keycap-sm flex items-center space-x-1 px-1.5 py-0.5 text-[10px] font-semibold cursor-pointer ${
                keepOpen ? 'keycap-sm-active' : ''
              }`}
              title={
                keepOpen
                  ? "Keep open: Enabled (won't auto-close when AI finishes)"
                  : 'Auto-close: Enabled (click to keep open)'
              }
            >
              <Pin
                className={`w-3 h-3 transition-transform ${
                  keepOpen ? 'fill-[#cba6f7] text-[#cba6f7] -rotate-45' : 'text-[#9399b2]'
                }`}
              />
              <span>{keepOpen ? 'Pinned' : 'Auto'}</span>
            </button>
          )}

          <div className="timer-chip flex items-center space-x-1 px-2 py-0.5 text-[11px] font-bold">
            <Clock className="w-3 h-3 text-[#fab387]" />
            <span>{formatTime(stats.elapsedSeconds)}</span>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="keycap-sm p-1 cursor-pointer"
            title="Close"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* VIEW 1: ACTIVITY HUB */}
      {view === 'hub' && (
        <div className="animate-in fade-in duration-150 space-y-1.5 py-0.5">
          {/* Pixel Snake */}
          <button
            onClick={() => setView('snake')}
            className="w-full p-2.5 keycap-row flex items-center justify-between group cursor-pointer"
          >
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-[#a6e3a1]/12 text-[#a6e3a1] border border-[#a6e3a1]/30 group-hover:scale-105 transition-transform">
                <Gamepad2 className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-[#f5e0dc] group-hover:text-[#a6e3a1] transition-colors">
                  Pixel Snake
                </div>
                <div className="text-[10px] text-[#a6e3a1] font-mono">
                  HI-SCORE: {snakeHighScore}
                </div>
              </div>
            </div>
            <span className="font-mono text-xs text-[#6c7086] group-hover:text-[#a6e3a1] transition-colors pr-0.5">
              ↵
            </span>
          </button>

          {/* Lo-Fi & Clips */}
          <button
            onClick={() => setView('youtube')}
            className="w-full p-2.5 keycap-row flex items-center justify-between group cursor-pointer"
          >
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-[#f38ba8]/12 text-[#f38ba8] border border-[#f38ba8]/30 group-hover:scale-105 transition-transform">
                <Headphones className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-[#f5e0dc] group-hover:text-[#f38ba8] transition-colors">
                  Lo-Fi &amp; Clips
                </div>
                <div className="text-[10px] text-[#9399b2]">
                  Ambient beats &amp; random videos
                </div>
              </div>
            </div>
            <span className="font-mono text-xs text-[#6c7086] group-hover:text-[#f38ba8] transition-colors pr-0.5">
              ↵
            </span>
          </button>

          {/* Dev & World Wire */}
          <button
            onClick={() => setView('news')}
            className="w-full p-2.5 keycap-row flex items-center justify-between group cursor-pointer"
          >
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-[#89dceb]/12 text-[#89dceb] border border-[#89dceb]/30 group-hover:scale-105 transition-transform">
                <Newspaper className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-[#f5e0dc] group-hover:text-[#89dceb] transition-colors">
                  Dev &amp; World Wire
                </div>
                <div className="text-[10px] text-[#9399b2]">
                  Live Top · Tech · World feeds
                </div>
              </div>
            </div>
            <span className="font-mono text-xs text-[#6c7086] group-hover:text-[#89dceb] transition-colors pr-0.5">
              ↵
            </span>
          </button>

          {/* Subtle Dismiss */}
          <button
            onClick={onClose}
            className="w-full mt-0.5 py-1 rounded-lg text-[11px] font-mono text-[#6c7086] hover:text-[#cdd6f4] transition-colors cursor-pointer text-center"
          >
            [esc] Hide panel
          </button>
        </div>
      )}

      {/* VIEW 2: SNAKE */}
      {view === 'snake' && (
        <div className="animate-in fade-in duration-150">
          <SnakeGame />
        </div>
      )}

      {/* VIEW 3: YOUTUBE */}
      {view === 'youtube' && (
        <div className="animate-in fade-in duration-150">
          <YouTubePlayer />
        </div>
      )}

      {/* VIEW 4: NEWS */}
      {view === 'news' && (
        <div className="animate-in fade-in duration-150">
          <NewsReader onBack={() => setView('hub')} />
        </div>
      )}
    </div>
  );
};
