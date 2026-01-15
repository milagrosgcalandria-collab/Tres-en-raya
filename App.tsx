
import React, { useState, useEffect, useCallback } from 'react';
import { Player, GameMode } from './types';
import Square from './components/Square';
import { getAIMove } from './geminiService';

const INITIAL_BOARD = Array(9).fill(null);

const calculateWinner = (squares: Player[]) => {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
  ];
  for (const [a, b, c] of lines) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a], line: [a, b, c] };
    }
  }
  return null;
};

const App: React.FC = () => {
  const [board, setBoard] = useState<Player[]>(INITIAL_BOARD);
  const [xIsNext, setXIsNext] = useState(true);
  const [gameMode, setGameMode] = useState<GameMode>(GameMode.AI);
  const [isThinking, setIsThinking] = useState(false);
  const [aiReasoning, setAiReasoning] = useState<string | null>(null);

  const winnerData = calculateWinner(board);
  const winner = winnerData?.winner || null;
  const winningLine = winnerData?.line || null;
  const isDraw = !winner && board.every(square => square !== null);
  const gameOver = !!winner || isDraw;

  const handleClick = useCallback((i: number) => {
    if (board[i] || gameOver || (gameMode === GameMode.AI && !xIsNext)) return;

    const newBoard = [...board];
    newBoard[i] = xIsNext ? 'X' : 'O';
    setBoard(newBoard);
    setXIsNext(!xIsNext);
    setAiReasoning(null);
  }, [board, gameOver, xIsNext, gameMode]);

  useEffect(() => {
    if (gameMode === GameMode.AI && !xIsNext && !gameOver && !isThinking) {
      const triggerAI = async () => {
        setIsThinking(true);
        await new Promise(r => setTimeout(r, 600));
        
        const result = await getAIMove(board);
        
        if (board[result.index] === null) {
          const newBoard = [...board];
          newBoard[result.index] = 'O';
          setBoard(newBoard);
          setAiReasoning(result.reasoning);
          setXIsNext(true);
        }
        setIsThinking(false);
      };
      triggerAI();
    }
  }, [xIsNext, gameMode, gameOver, board, isThinking]);

  const resetGame = () => {
    setBoard(INITIAL_BOARD);
    setXIsNext(true);
    setAiReasoning(null);
    setIsThinking(false);
  };

  const getStatus = () => {
    if (winner) return `¡Ganador: ${winner}!`;
    if (isDraw) return '¡Empate!';
    if (isThinking) return 'Gemini está pensando...';
    return `Turno de: ${xIsNext ? 'X' : 'O'}`;
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[#0f172a] text-slate-100">
      {/* Header */}
      <div className="text-center mb-8 animate-fade-in">
        <h1 className="text-5xl md:text-7xl font-extrabold mb-2 bg-gradient-to-r from-indigo-400 to-rose-400 bg-clip-text text-transparent">
          Tic-Tac-Toe
        </h1>
        <p className="text-slate-400 text-lg">Impulsado por Gemini 3 Flash</p>
      </div>

      {/* Mode Selection with integrated Thought Bubble */}
      <div className="relative mb-8">
        {aiReasoning && (
          <div className="absolute bottom-full left-0 mb-4 w-64 glass p-3 rounded-2xl border-b-4 border-rose-500 animate-fade-in shadow-xl z-10">
            <p className="text-[10px] font-bold text-rose-400 uppercase tracking-widest mb-1 flex items-center gap-1">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
              </span>
              Gemini dice:
            </p>
            <p className="text-xs text-slate-200 italic leading-snug line-clamp-3">
              "{aiReasoning}"
            </p>
            {/* Arrow for the bubble */}
            <div className="absolute -bottom-2 left-8 w-4 h-4 glass rotate-45 border-r border-b border-white/10 bg-[#1e293b]"></div>
          </div>
        )}
        
        <div className="flex gap-4 glass p-2 rounded-2xl">
          <button
            onClick={() => { setGameMode(GameMode.AI); resetGame(); }}
            className={`px-6 py-2 rounded-xl transition-all font-semibold flex items-center gap-2 ${gameMode === GameMode.AI ? 'bg-indigo-600 shadow-lg shadow-indigo-600/20' : 'hover:bg-slate-700'}`}
          >
            <i className={`fa-solid fa-robot ${isThinking ? 'animate-bounce text-rose-300' : ''}`}></i> 
            VS IA
          </button>
          <button
            onClick={() => { setGameMode(GameMode.PVP); resetGame(); }}
            className={`px-6 py-2 rounded-xl transition-all font-semibold flex items-center gap-2 ${gameMode === GameMode.PVP ? 'bg-indigo-600 shadow-lg shadow-indigo-600/20' : 'hover:bg-slate-700'}`}
          >
            <i className="fa-solid fa-users"></i> 
            Local
          </button>
        </div>
      </div>

      {/* Game Status */}
      <div className={`text-2xl font-bold mb-6 transition-all duration-300 ${winner ? 'text-emerald-400 scale-110' : ''}`}>
        {getStatus()}
      </div>

      {/* Board */}
      <div className="grid grid-cols-3 gap-3 md:gap-4 glass p-4 rounded-3xl shadow-2xl relative">
        {board.map((square, i) => (
          <Square
            key={i}
            value={square}
            onClick={() => handleClick(i)}
            isWinningSquare={winningLine?.includes(i) || false}
            disabled={isThinking || gameOver}
          />
        ))}
      </div>

      {/* Reset Button */}
      <button
        onClick={resetGame}
        className="mt-12 px-10 py-4 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-2xl font-bold text-lg transition-all active:scale-95 flex items-center gap-2 group"
      >
        <i className="fa-solid fa-rotate-right group-hover:rotate-180 transition-transform duration-500"></i>
        Reiniciar Juego
      </button>

      {/* Footer Info */}
      <footer className="mt-auto py-6 text-slate-500 text-sm">
        Desarrollado con <i className="fa-solid fa-heart text-rose-500"></i> por un Senior Frontend Expert
      </footer>
    </div>
  );
};

export default App;
