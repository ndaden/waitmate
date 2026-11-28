import { useRef, useState } from 'react';
import { GripVertical } from 'lucide-react';
import { invoke } from '@tauri-apps/api/core';
import { CompanionMood } from '../types';
import { BitMascot } from './BitMascot';

interface CompanionAvatarProps {
  mood: CompanionMood;
  onClick?: () => void;
  onTestClick?: () => void;
}

export const CompanionAvatar: React.FC<CompanionAvatarProps> = ({
  mood,
  onClick,
}) => {
  const dragStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    dragStartRef.current = { x: e.clientX, y: e.clientY, time: Date.now() };

    try {
      invoke('start_dragging');
    } catch (err) {
      console.warn('start_dragging error:', err);
    }
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (!dragStartRef.current) return;
    const dx = Math.abs(e.clientX - dragStartRef.current.x);
    const dy = Math.abs(e.clientY - dragStartRef.current.y);
    const dt = Date.now() - dragStartRef.current.time;

    if (dx < 6 && dy < 6 && dt < 400) {
      if (onClick) onClick();
    }
    dragStartRef.current = null;
  };

  const isIdle = mood === 'idle' || mood === 'sleeping';
  const mascotSize = isIdle ? 76 : 64;

  return (
    <div className="relative flex flex-col items-center select-none group shadow-none! [box-shadow:none]!">
      <div
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`relative flex items-center justify-center cursor-grab active:cursor-grabbing ${
          isIdle ? 'pb-3 pt-1 px-2' : 'p-0.5'
        }`}
        title="Drag to move • Click to open"
      >
        {/* Subtle drag handle on hover */}
        <div className="absolute -left-1 opacity-0 group-hover:opacity-50 transition-opacity pointer-events-none text-[#9399b2]">
          <GripVertical className="w-3.5 h-3.5" />
        </div>

        <BitMascot mood={mood} isHovered={isHovered} size={mascotSize} />

        {/* Tactile keycap label in idle mode */}
        {isIdle && (
          <div className="absolute bottom-0 z-20 px-2 py-0.5 rounded-md text-[9px] font-mono font-semibold tracking-wide bg-[#181825] text-[#9399b2] group-hover:text-[#f5e0dc] border border-[#313244] border-b-[2.5px] border-b-[#11111b] shadow-none! [box-shadow:none]! transition-colors">
            WaitMate
          </div>
        )}
      </div>
    </div>
  );
};
