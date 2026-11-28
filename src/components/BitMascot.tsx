import React from 'react';
import { CompanionMood } from '../types';

export interface BitMascotProps {
  mood: CompanionMood;
  isHovered?: boolean;
  size?: number;
}

export const BitMascot: React.FC<BitMascotProps> = ({
  mood,
  isHovered = false,
  size = 76,
}) => {
  const isSleeping = (mood === 'idle' || mood === 'sleeping') && !isHovered;
  const isWinking = (mood === 'idle' || mood === 'sleeping') && isHovered;
  const isActive = mood === 'active';
  const isSuccess = mood === 'success';

  const visualState = isSuccess
    ? 'success'
    : isActive
    ? 'active'
    : isWinking
    ? 'hover'
    : 'idle';

  const animClass = isSuccess
    ? 'wm-anim-hop'
    : isActive
    ? 'wm-anim-bob'
    : isWinking
    ? 'transition-transform duration-150 scale-105'
    : 'wm-anim-breathe';

  const shellFill = isSleeping ? '#262637' : '#313244';
  const shellStroke = isSuccess
    ? '#a6e3a1'
    : isActive
    ? '#89dceb'
    : isWinking
    ? '#6c7086'
    : '#45475a';
  const headbandStroke = isSleeping ? '#585b70' : '#cba6f7';
  const earcupFill = isSleeping ? '#45475a' : '#f38ba8';
  const ledColor = isSuccess
    ? '#a6e3a1'
    : isActive
    ? '#cba6f7'
    : isWinking
    ? '#fab387'
    : '#45475a';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 84 84"
      fill="none"
      data-bit-state={visualState}
      className={`${animClass} block overflow-visible select-none shadow-none! [box-shadow:none]!`}
      aria-label={`Bit companion (${visualState})`}
    >
      {/* Lo-Fi Headband */}
      <path
        d="M13 41V32C13 17 24 11 42 11C60 11 71 17 71 32V41"
        stroke={headbandStroke}
        strokeWidth="3.5"
        strokeLinecap="round"
      />

      {/* Status LED under headband */}
      <circle
        cx="56"
        cy="17"
        r="3"
        fill={ledColor}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        className={isActive ? 'wm-anim-dot' : undefined}
      />

      {/* Idle zZz */}
      {isSleeping && (
        <text
          x="56"
          y="16"
          fill="#7f849c"
          fontSize="10"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          fontWeight="bold"
          className="wm-anim-zzz"
        >
          zZz
        </text>
      )}

      {/* Success Sparkles */}
      {isSuccess && (
        <g>
          <text x="61" y="17" fill="#f9e2af" fontSize="12">
            ✦
          </text>
          <text x="11" y="21" fill="#a6e3a1" fontSize="10">
            ✦
          </text>
        </g>
      )}

      {/* CRT Rounded Body */}
      <rect
        x="16"
        y="19"
        width="52"
        height="47"
        rx="14"
        fill={shellFill}
        stroke={shellStroke}
        strokeWidth="2"
      />
      {/* Bottom Keycap Bevel Shading */}
      <path
        d="M18 55C18 61 22.5 65 28 65H56C61.5 65 66 61 66 55"
        fill="#1e1e2e"
        opacity="0.55"
      />

      {/* Headset Earcups */}
      <rect
        x="9"
        y="34"
        width="8"
        height="17"
        rx="4"
        fill={earcupFill}
        stroke="#181825"
        strokeWidth="1.5"
      />
      <rect
        x="67"
        y="34"
        width="8"
        height="17"
        rx="4"
        fill={earcupFill}
        stroke="#181825"
        strokeWidth="1.5"
      />

      {/* Inner Dark CRT Screen */}
      <rect
        x="22"
        y="25"
        width="40"
        height="28"
        rx="8"
        fill="#11111b"
        stroke="#181825"
        strokeWidth="1.5"
      />

      {/* Front Mini Keycaps */}
      <rect
        x="25"
        y="57"
        width="10"
        height="4"
        rx="2"
        fill={isSleeping ? '#585b70' : '#fab387'}
      />
      <circle
        cx="53"
        cy="59"
        r="2.2"
        fill={isSleeping ? '#45475a' : '#a6e3a1'}
      />
      <circle
        cx="59"
        cy="59"
        r="2.2"
        fill={isSleeping ? '#45475a' : '#89dceb'}
      />

      {/* FACE 1: IDLE SLEEPING */}
      {isSleeping && (
        <g>
          <path
            d="M29 38C30.5 40 33.5 40 35 38"
            stroke="#6c7086"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M49 38C50.5 40 53.5 40 55 38"
            stroke="#6c7086"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M39 43.5Q42 45 45 43.5"
            stroke="#6c7086"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* FACE 2: HOVER WINK */}
      {isWinking && (
        <g>
          <path
            d="M29 38.5C31 35 35 35 37 38.5"
            stroke="#fab387"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <rect x="48" y="33.5" width="6" height="8" rx="3" fill="#fab387" />
          <circle cx="52" cy="35.5" r="1.3" fill="#ffffff" />
          <ellipse cx="27" cy="43" rx="2.5" ry="1.4" fill="#f38ba8" opacity="0.5" />
          <ellipse cx="57" cy="43" rx="2.5" ry="1.4" fill="#f38ba8" opacity="0.5" />
          <path
            d="M38.5 44Q42 47 45.5 44"
            stroke="#fab387"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* FACE 3: ACTIVE THINKING */}
      {isActive && (
        <g>
          <text
            x="25"
            y="32"
            fill="#a6e3a1"
            fontSize="6.5"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            fontWeight="bold"
            className="wm-anim-cursor"
          >
            &gt;_
          </text>
          <g className="wm-anim-scan">
            <rect x="30" y="34" width="6" height="8" rx="3" fill="#89dceb" />
            <circle cx="34" cy="36" r="1.4" fill="#ffffff" />
            <rect x="48" y="34" width="6" height="8" rx="3" fill="#89dceb" />
            <circle cx="52" cy="36" r="1.4" fill="#ffffff" />
          </g>
          <ellipse cx="27" cy="43.5" rx="2.5" ry="1.4" fill="#f38ba8" opacity="0.55" />
          <ellipse cx="57" cy="43.5" rx="2.5" ry="1.4" fill="#f38ba8" opacity="0.55" />
          <path
            d="M38 44Q40 46.5 42 44.5Q44 46.5 46 44"
            stroke="#cba6f7"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* FACE 4: SUCCESS HAPPY */}
      {isSuccess && (
        <g>
          <path
            d="M28.5 38.5C30.5 34.5 34.5 34.5 36.5 38.5"
            stroke="#a6e3a1"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M47.5 38.5C49.5 34.5 53.5 34.5 55.5 38.5"
            stroke="#a6e3a1"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <ellipse cx="27" cy="42.5" rx="3" ry="1.8" fill="#f38ba8" opacity="0.7" />
          <ellipse cx="57" cy="42.5" rx="3" ry="1.8" fill="#f38ba8" opacity="0.7" />
          <path
            d="M37 41.5H47C47 46 44.8 48 42 48C39.2 48 37 46 37 41.5Z"
            fill="#a6e3a1"
          />
        </g>
      )}
    </svg>
  );
};
