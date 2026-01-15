
export type Player = 'X' | 'O' | null;

export interface GameState {
  board: Player[];
  xIsNext: boolean;
  winner: Player;
  winningLine: number[] | null;
  isDraw: boolean;
  history: Player[][];
}

export enum GameMode {
  PVP = 'PVP',
  AI = 'AI'
}

export interface AIResponse {
  index: number;
  reasoning: string;
}
