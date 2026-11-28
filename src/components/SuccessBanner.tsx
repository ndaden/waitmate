import { Sparkles, Trophy, X } from 'lucide-react';
import { GameStats, StopPayload } from '../types';

interface SuccessBannerProps {
  stats: GameStats;
  stopPayload: StopPayload | null;
  onClose?: () => void;
}

export const SuccessBanner: React.FC<SuccessBannerProps> = ({ stats, stopPayload, onClose }) => {
  const isNewHighScore = stats.score > 0 && stats.score >= stats.highScore;

  return (
    <div className="w-80 bit-panel border-[#a6e3a1]/70! border-b-[#11111b]! p-3 select-none relative">
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-2.5 right-2.5 keycap-sm p-1 cursor-pointer"
          title="Close"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}

      <div className="flex items-center space-x-2.5 mb-2.5 pr-7">
        <div className="p-1.5 rounded-xl bg-[#a6e3a1]/15 text-[#a6e3a1] border border-[#a6e3a1]/35">
          <Sparkles className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <h3 className="text-xs font-mono font-extrabold text-[#a6e3a1]">
            {'>_ READY!'}
          </h3>
          <p className="text-[11px] text-[#9399b2] truncate max-w-[195px]">
            {stopPayload?.summary || 'AI response is ready.'}
          </p>
        </div>
      </div>

      <div className="p-2.5 rounded-xl bg-[#181825] border border-[#313244] flex items-center justify-between font-mono">
        <div>
          <span className="text-[9px] uppercase font-bold text-[#6c7086] block">Break Score</span>
          <span className="text-sm font-extrabold text-[#a6e3a1]">
            {stats.score} <span className="text-[11px] font-normal text-[#6c7086]">pts</span>
          </span>
        </div>

        {isNewHighScore ? (
          <div className="flex items-center space-x-1 px-2 py-0.5 rounded-md bg-[#f9e2af]/15 border border-[#f9e2af]/35 text-[#f9e2af] text-[10px] font-bold">
            <Trophy className="w-3 h-3 text-[#f9e2af]" />
            <span>NEW HI!</span>
          </div>
        ) : (
          <span className="text-[11px] text-[#9399b2]">
            BEST: {stats.highScore}
          </span>
        )}
      </div>
    </div>
  );
};
