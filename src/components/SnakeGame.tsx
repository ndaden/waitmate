import { useState, useEffect, useRef, useCallback } from 'react';
import { Trophy, RefreshCw } from 'lucide-react';

interface Position {
  x: number;
  y: number;
}

const GRID_COLS = 20;
const GRID_ROWS = 14;
const CELL_SIZE = 14; // 280 x 196 px
const INITIAL_SNAKE: Position[] = [
  { x: 6, y: 7 },
  { x: 5, y: 7 },
  { x: 4, y: 7 },
];
const INITIAL_DIRECTION = 'RIGHT';
const BASE_SPEED_MS = 135;

export const SnakeGame: React.FC = () => {
  const [snake, setSnake] = useState<Position[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Position & { isBonus?: boolean }>({ x: 14, y: 7, isBonus: false });
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState<number>(() => {
    const saved = localStorage.getItem('waitmate_snake_highscore');
    return saved ? parseInt(saved, 10) : 0;
  });

  const nextDirectionRef = useRef<string>(INITIAL_DIRECTION);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const spawnFood = useCallback((currentSnake: Position[]): Position & { isBonus?: boolean } => {
    let newPos: Position;
    let collision = true;
    while (collision) {
      newPos = {
        x: Math.floor(Math.random() * GRID_COLS),
        y: Math.floor(Math.random() * GRID_ROWS),
      };
      collision = currentSnake.some((segment) => segment.x === newPos.x && segment.y === newPos.y);
    }
    const isBonus = Math.random() < 0.25;
    return { ...newPos!, isBonus };
  }, []);

  const resetGame = useCallback(() => {
    setSnake(INITIAL_SNAKE);
    nextDirectionRef.current = INITIAL_DIRECTION;
    setScore(0);
    setIsGameOver(false);
    setFood(spawnFood(INITIAL_SNAKE));
  }, [spawnFood]);

  const changeDirection = useCallback((newDir: string) => {
    const current = nextDirectionRef.current;
    if (newDir === 'UP' && current !== 'DOWN') nextDirectionRef.current = 'UP';
    if (newDir === 'DOWN' && current !== 'UP') nextDirectionRef.current = 'DOWN';
    if (newDir === 'LEFT' && current !== 'RIGHT') nextDirectionRef.current = 'LEFT';
    if (newDir === 'RIGHT' && current !== 'LEFT') nextDirectionRef.current = 'RIGHT';
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'KeyW', 'KeyZ'].includes(e.code)) {
        e.preventDefault();
        changeDirection('UP');
      } else if (['ArrowDown', 'KeyS'].includes(e.code)) {
        e.preventDefault();
        changeDirection('DOWN');
      } else if (['ArrowLeft', 'KeyA', 'KeyQ'].includes(e.code)) {
        e.preventDefault();
        changeDirection('LEFT');
      } else if (['ArrowRight', 'KeyD'].includes(e.code)) {
        e.preventDefault();
        changeDirection('RIGHT');
      } else if (e.code === 'Space' && isGameOver) {
        e.preventDefault();
        resetGame();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [changeDirection, isGameOver, resetGame]);

  useEffect(() => {
    if (isGameOver) return;

    const currentSpeed = Math.max(65, BASE_SPEED_MS - Math.floor(score / 30) * 8);

    const gameInterval = setInterval(() => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const dir = nextDirectionRef.current;

        let newHead: Position;
        if (dir === 'UP') newHead = { x: head.x, y: head.y - 1 };
        else if (dir === 'DOWN') newHead = { x: head.x, y: head.y + 1 };
        else if (dir === 'LEFT') newHead = { x: head.x - 1, y: head.y };
        else newHead = { x: head.x + 1, y: head.y };

        if (
          newHead.x < 0 ||
          newHead.x >= GRID_COLS ||
          newHead.y < 0 ||
          newHead.y >= GRID_ROWS
        ) {
          setIsGameOver(true);
          return prevSnake;
        }

        if (prevSnake.some((seg) => seg.x === newHead.x && seg.y === newHead.y)) {
          setIsGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        if (newHead.x === food.x && newHead.y === food.y) {
          const points = food.isBonus ? 30 : 10;
          setScore((s) => {
            const nextScore = s + points;
            if (nextScore > highScore) {
              setHighScore(nextScore);
              localStorage.setItem('waitmate_snake_highscore', nextScore.toString());
            }
            return nextScore;
          });
          setFood(spawnFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    }, currentSpeed);

    return () => clearInterval(gameInterval);
  }, [food, isGameOver, score, highScore, spawnFood]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // CRT Dark Phosphor Background
    ctx.fillStyle = '#11111b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle CRT Grid
    ctx.strokeStyle = 'rgba(205, 214, 244, 0.04)';
    ctx.lineWidth = 0.5;
    for (let x = 0; x <= GRID_COLS; x++) {
      ctx.beginPath();
      ctx.moveTo(x * CELL_SIZE, 0);
      ctx.lineTo(x * CELL_SIZE, GRID_ROWS * CELL_SIZE);
      ctx.stroke();
    }
    for (let y = 0; y <= GRID_ROWS; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * CELL_SIZE);
      ctx.lineTo(GRID_COLS * CELL_SIZE, y * CELL_SIZE);
      ctx.stroke();
    }

    // Food: Gold Bonus Orb or Cute Pink Apple with Mint Stem
    const fx = food.x * CELL_SIZE + CELL_SIZE / 2;
    const fy = food.y * CELL_SIZE + CELL_SIZE / 2;
    if (food.isBonus) {
      ctx.fillStyle = '#f9e2af';
      ctx.beginPath();
      ctx.arc(fx, fy, CELL_SIZE / 2 - 1, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#f38ba8';
      ctx.beginPath();
      ctx.arc(fx, fy + 0.5, CELL_SIZE / 2 - 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a6e3a1';
      ctx.fillRect(fx - 1, food.y * CELL_SIZE + 1, 2, 2.5);
    }

    // Pastel Snake with Cute Directional Eyes on Head
    const dir = nextDirectionRef.current;
    snake.forEach((segment, idx) => {
      const sx = segment.x * CELL_SIZE;
      const sy = segment.y * CELL_SIZE;
      ctx.fillStyle = idx === 0 ? '#a6e3a1' : idx % 2 === 1 ? '#94e2d5' : '#89dceb';
      ctx.beginPath();
      ctx.roundRect(sx + 1, sy + 1, CELL_SIZE - 2, CELL_SIZE - 2, idx === 0 ? 4 : 3);
      ctx.fill();

      if (idx === 0) {
        ctx.fillStyle = '#11111b';
        let e1: [number, number] = [sx + 9.5, sy + 4.5];
        let e2: [number, number] = [sx + 9.5, sy + 9.5];
        if (dir === 'LEFT') {
          e1 = [sx + 4.5, sy + 4.5];
          e2 = [sx + 4.5, sy + 9.5];
        } else if (dir === 'UP') {
          e1 = [sx + 4.5, sy + 4.5];
          e2 = [sx + 9.5, sy + 4.5];
        } else if (dir === 'DOWN') {
          e1 = [sx + 4.5, sy + 9.5];
          e2 = [sx + 9.5, sy + 9.5];
        }
        ctx.beginPath();
        ctx.arc(e1[0], e1[1], 1.35, 0, Math.PI * 2);
        ctx.moveTo(e2[0] + 1.35, e2[1]);
        ctx.arc(e2[0], e2[1], 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }, [snake, food]);

  return (
    <div className="flex flex-col items-center w-full select-none">
      {/* Monospace Score Bar */}
      <div className="w-full flex items-center justify-between px-2.5 py-1 mb-2 rounded-lg bg-[#181825] border border-[#313244] text-xs font-mono">
        <div className="flex items-center space-x-1.5">
          <span className="text-[10px] text-[#9399b2]">SCORE</span>
          <span className="font-extrabold text-[#a6e3a1]">{score}</span>
        </div>

        <div className="flex items-center space-x-1.5">
          <Trophy className="w-3 h-3 text-[#f9e2af]" />
          <span className="text-[10px] text-[#9399b2]">HI</span>
          <span className="font-extrabold text-[#f9e2af]">{highScore}</span>
        </div>
      </div>

      {/* CRT Screen Canvas */}
      <div className="w-full relative rounded-xl overflow-hidden border-2 border-[#313244] bg-[#11111b] flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={GRID_COLS * CELL_SIZE}
          height={GRID_ROWS * CELL_SIZE}
          className="block"
        />

        {isGameOver && (
          <div className="absolute inset-0 bg-[#11111b]/92 flex flex-col items-center justify-center p-3 text-center animate-in fade-in">
            <span className="text-sm font-mono font-extrabold text-[#f38ba8] mb-0.5 uppercase tracking-wider">
              Game Over
            </span>
            <span className="text-xs font-mono text-[#cdd6f4] mb-3">{score} pts</span>
            <button
              onClick={resetGame}
              className="keycap-sm flex items-center space-x-1.5 px-3 py-1.5 font-semibold text-xs cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#a6e3a1]" />
              <span>Play Again (Space)</span>
            </button>
          </div>
        )}
      </div>

      {/* Keyboard Hints */}
      <div className="mt-2 flex items-center justify-between w-full px-1 text-[10px] text-[#6c7086] font-mono">
        <span>[WASD / ZQSD / Arrows]</span>
        <span>[SPACE] Replay</span>
      </div>
    </div>
  );
};
