
import React from 'react';
import { Player } from '../types';

interface SquareProps {
  value: Player;
  onClick: () => void;
  isWinningSquare: boolean;
  disabled: boolean;
}

const Square: React.FC<SquareProps> = ({ value, onClick, isWinningSquare, disabled }) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled || value !== null}
      className={`
        h-24 w-24 md:h-32 md:w-32 text-4xl md:text-6xl font-extrabold flex items-center justify-center
        transition-all duration-300 rounded-2xl glass
        ${value === null ? 'hover:bg-slate-700/50 cursor-pointer' : 'cursor-default'}
        ${isWinningSquare ? 'bg-emerald-500/30 border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.3)]' : ''}
        ${value === 'X' ? 'text-indigo-400' : 'text-rose-400'}
        active:scale-95
      `}
    >
      <span className={value ? 'animate-fade-in' : ''}>
        {value === 'X' && <i className="fa-solid fa-xmark"></i>}
        {value === 'O' && <i className="fa-solid fa-circle-notch"></i>}
      </span>
    </button>
  );
};

export default Square;
