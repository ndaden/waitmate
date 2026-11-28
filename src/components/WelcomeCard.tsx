import React from 'react';
import { Sparkles, Terminal, Gamepad2, Pin, ArrowRight } from 'lucide-react';
import { BitMascot } from './BitMascot';

interface WelcomeCardProps {
  onDismiss: () => void;
}

export const WelcomeCard: React.FC<WelcomeCardProps> = ({ onDismiss }) => {
  return (
    <div className="w-80 bit-panel p-4 select-none animate-in fade-in zoom-in-95 duration-200">
      {/* Header with Bit */}
      <div className="flex items-center space-x-2.5 mb-3">
        <div className="w-11 h-11 rounded-xl bg-[#181825] border border-[#313244] flex items-center justify-center flex-shrink-0">
          <BitMascot mood="active" size={40} />
        </div>
        <div>
          <h2 className="text-sm font-extrabold text-[#f5e0dc] flex items-center space-x-1.5">
            <span>Hi, I&apos;m Bit · WaitMate</span>
            <Sparkles className="w-3.5 h-3.5 text-[#f9e2af]" />
          </h2>
          <p className="text-[11px] text-[#9399b2]">Your cozy AI coding companion</p>
        </div>
      </div>

      {/* Feature Highlights */}
      <div className="space-y-2 mb-3.5 text-xs">
        <div className="flex items-start space-x-2.5 p-2 rounded-xl bg-[#181825] border border-[#313244]">
          <div className="mt-0.5 p-1 rounded-md bg-[#cba6f7]/15 text-[#cba6f7]">
            <Terminal className="w-3.5 h-3.5" />
          </div>
          <div>
            <span className="font-bold text-[#f5e0dc] block text-[11px]">Auto AI Detection</span>
            <span className="text-[10px] text-[#9399b2] leading-tight block">
              Wakes up automatically when Antigravity, Claude, or Aider starts thinking.
            </span>
          </div>
        </div>

        <div className="flex items-start space-x-2.5 p-2 rounded-xl bg-[#181825] border border-[#313244]">
          <div className="mt-0.5 p-1 rounded-md bg-[#a6e3a1]/15 text-[#a6e3a1]">
            <Gamepad2 className="w-3.5 h-3.5" />
          </div>
          <div>
            <span className="font-bold text-[#f5e0dc] block text-[11px]">Cozy Micro-Breaks</span>
            <span className="text-[10px] text-[#9399b2] leading-tight block">
              Play CRT Snake, tune into Lo-Fi beats, or skim live tech headlines.
            </span>
          </div>
        </div>

        <div className="flex items-start space-x-2.5 p-2 rounded-xl bg-[#181825] border border-[#313244]">
          <div className="mt-0.5 p-1 rounded-md bg-[#89dceb]/15 text-[#89dceb]">
            <Pin className="w-3.5 h-3.5" />
          </div>
          <div>
            <span className="font-bold text-[#f5e0dc] block text-[11px]">Auto-Hide or Pin</span>
            <span className="text-[10px] text-[#9399b2] leading-tight block">
              Retracts the instant your answer arrives, or toggle Pinned to stay open.
            </span>
          </div>
        </div>
      </div>

      {/* Lavender Keycap CTA */}
      <button
        onClick={onDismiss}
        className="w-full py-2 px-3 rounded-xl bg-[#cba6f7] hover:bg-[#d6b8fa] text-[#11111b] font-extrabold text-xs border border-[#cba6f7] border-b-[3px] border-b-[#7c52b5] active:translate-y-[1.5px] active:border-b transition-all cursor-pointer flex items-center justify-center space-x-1.5"
      >
        <span>Let&apos;s code together</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
