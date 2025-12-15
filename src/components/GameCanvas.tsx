import React, { useRef, useEffect, useImperativeHandle, forwardRef, useState } from 'react';
import { ParticleSystem } from './ParticleSystem';
import { soundManager } from '../utils/audio';

export interface GameHandle {
  playGame: () => void;
  stopGame: () => void;
  restartGame: () => void;
  changeDirection: (dir: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT') => void;
}

interface Point {
  x: number;
  y: number;
}

interface GameCanvasProps {
  updateScores: (user: number, comp: number) => void;
  onGameOver: (winner: string) => void;
  setGameState: (state: 'start' | 'playing' | 'paused' | 'gameover') => void;
}

// Configuration
const baseBoxSize = 25;
let boxSize = baseBoxSize;
let canvasWidth = 800;
let canvasHeight = 600;
const initialGameSpeed = 220;

const generateCoin = (cols: number, rows: number): Point => {
  const x = Math.floor(Math.random() * cols) * boxSize;
  const y = Math.floor(Math.random() * rows) * boxSize;
  return { x, y };
};

const GameCanvas = forwardRef<GameHandle, GameCanvasProps>(({ updateScores, onGameOver, setGameState }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const requestRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const timeAccumulatorRef = useRef<number>(0);

  // Game Logic State
  const userSnakeRef = useRef<Point[]>([{ x: 100, y: 100 }]);
  const compSnakeRef = useRef<Point[]>([{ x: 300, y: 300 }]);
  const userDirectionRef = useRef<Point>({ x: baseBoxSize, y: 0 });
  const nextUserDirectionRef = useRef<Point>({ x: baseBoxSize, y: 0 });
  const compDirectionRef = useRef<Point>({ x: -baseBoxSize, y: 0 });

  const coinRef = useRef<Point>({ x: 0, y: 0 });

  const userScoreRef = useRef<number>(0);
  const compScoreRef = useRef<number>(0);
  const isRunningRef = useRef<boolean>(false);
  const particleSystemRef = useRef<ParticleSystem>(new ParticleSystem());
  const speedRef = useRef<number>(initialGameSpeed);

  // Environment
  const touchStartRef = useRef<{ x: number, y: number } | null>(null);

  // --- RESPONSIVE LOGIC ---
  const updateDimensions = () => {
    if (containerRef.current && canvasRef.current) {
      // Use container dimensions for more reliable sizing on mobile
      const containerWidth = containerRef.current.clientWidth;
      const containerHeight = containerRef.current.clientHeight;

      // Add margin for border and D-Pad controls at bottom
      const horizontalMargin = 10;
      const topMargin = 10;
      const bottomMargin = 160; // Extra space for D-Pad on mobile

      const maxWidth = containerWidth - horizontalMargin * 2;
      const maxHeight = containerHeight - topMargin - bottomMargin;

      const cols = Math.floor(maxWidth / baseBoxSize);
      const rows = Math.floor(maxHeight / baseBoxSize);

      canvasWidth = cols * baseBoxSize;
      canvasHeight = rows * baseBoxSize;

      canvasRef.current.width = canvasWidth;
      canvasRef.current.height = canvasHeight;

      coinRef.current = generateCoin(cols, rows);

      particleSystemRef.current.createDust(canvasWidth, canvasHeight, 50);
    }
  }

  useEffect(() => {
    updateDimensions();
    window.addEventListener('resize', updateDimensions);

    userSnakeRef.current = [{ x: 5 * boxSize, y: 5 * boxSize }];
    compSnakeRef.current = [{ x: 10 * boxSize, y: 10 * boxSize }];

    return () => window.removeEventListener('resize', updateDimensions);
  }, []);


  const stopGameLoop = () => {
    if (requestRef.current) {
      cancelAnimationFrame(requestRef.current);
      requestRef.current = null;
    }
    isRunningRef.current = false;
    soundManager.stopBackgroundMusic();
  };

  // --- REALISTIC DRAWING ---

  const drawRealisticSnake = (ctx: CanvasRenderingContext2D, snake: Point[], direction: Point, baseColor: string, isUser: boolean) => {
    ctx.shadowBlur = 15;
    ctx.shadowColor = 'rgba(0,0,0,0.8)';

    snake.forEach((seg, i) => {
      const cx = seg.x + boxSize / 2;
      const cy = seg.y + boxSize / 2;
      const radius = boxSize / 2 - 2;

      const grad = ctx.createRadialGradient(cx - 5, cy - 5, 2, cx, cy, radius);
      grad.addColorStop(0, isUser ? '#4facfe' : '#ff9a9e');
      grad.addColorStop(0.5, baseColor);
      grad.addColorStop(1, '#000');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      for (let j = 0; j < 5; j++) {
        ctx.beginPath();
        ctx.arc(cx + (Math.random() - 0.5) * 10, cy + (Math.random() - 0.5) * 10, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      // HEAD DETAILS
      if (i === 0) {
        // Calculate Rotation angle
        let angle = 0;
        if (direction.x > 0) angle = 0; // Right
        else if (direction.x < 0) angle = Math.PI; // Left
        else if (direction.y > 0) angle = Math.PI / 2; // Down
        else if (direction.y < 0) angle = -Math.PI / 2; // Up

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angle);

        // Eyes
        ctx.shadowBlur = 5;
        ctx.shadowColor = isUser ? '#00ffff' : '#ff0000';
        ctx.fillStyle = isUser ? '#00ffff' : '#ff0000';

        const eyeOffset = 6;
        const eyeSpacing = 5;
        // Eyes positioned relative to rotated head (Facing Right is 0 deg)
        ctx.beginPath(); ctx.arc(0 + eyeOffset, -eyeSpacing, 3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(0 + eyeOffset, eyeSpacing, 3, 0, Math.PI * 2); ctx.fill();

        // Tongue
        if (Math.random() > 0.8) {
          ctx.strokeStyle = '#ff0055';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(radius, 0);
          ctx.lineTo(radius + 10, 0);
          ctx.lineTo(radius + 15, -3);
          ctx.moveTo(radius + 10, 0);
          ctx.lineTo(radius + 15, 3);
          ctx.stroke();
        }
        ctx.restore();

        ctx.shadowBlur = 15;
        ctx.shadowColor = 'rgba(0,0,0,0.8)';
      }
    });
    ctx.shadowBlur = 0;
  };

  const drawAtmosphere = (ctx: CanvasRenderingContext2D) => {
    const grad = ctx.createRadialGradient(canvasWidth / 2, canvasHeight / 2, canvasHeight / 3, canvasWidth / 2, canvasHeight / 2, canvasHeight);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(0,0,0,0.8)');

    ctx.fillStyle = '#0f0f1a';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Grid
    ctx.strokeStyle = 'rgba(50, 50, 100, 0.1)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= canvasWidth; x += boxSize * 2) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvasHeight); ctx.stroke();
    }
    for (let y = 0; y <= canvasHeight; y += boxSize * 2) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvasWidth, y); ctx.stroke();
    }

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // GLOWING BORDER
    ctx.strokeStyle = '#00ffff';
    ctx.lineWidth = 4;
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#00ffff';
    ctx.strokeRect(0, 0, canvasWidth, canvasHeight);
    ctx.shadowBlur = 0;
  };

  const drawFood = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
    const cx = x + boxSize / 2;
    const cy = y + boxSize / 2;

    ctx.shadowBlur = 20;
    ctx.shadowColor = '#00ff41';
    ctx.fillStyle = '#ccffcc';

    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
  };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    drawAtmosphere(ctx);

    particleSystemRef.current.draw(ctx);

    drawFood(ctx, coinRef.current.x, coinRef.current.y);

    // Pass Direction
    drawRealisticSnake(ctx, userSnakeRef.current, userDirectionRef.current, '#0052d4', true);
    drawRealisticSnake(ctx, compSnakeRef.current, compDirectionRef.current, '#9d0208', false);
  };

  // --- PHYSICS & AI --- (Unchanged logic sections abbreviated for clarity where possible)
  const isCollision = (head: Point, snake: Point[]): boolean => {
    if (head.x < 0 || head.x >= canvasWidth || head.y < 0 || head.y >= canvasHeight) {
      return true;
    }
    for (let segment of snake) {
      if (head.x === segment.x && head.y === segment.y) {
        return true;
      }
    }
    return false;
  };

  const updateCompDirection = () => {
    const compHead = compSnakeRef.current[0];
    const coin = coinRef.current;
    const currentDir = compDirectionRef.current;

    const possibleMoves = [
      { x: 0, y: -boxSize },
      { x: 0, y: boxSize },
      { x: -boxSize, y: 0 },
      { x: boxSize, y: 0 }
    ];

    const validMoves = possibleMoves.filter(move => !(move.x === -currentDir.x && move.y === -currentDir.y));

    const safeMoves = validMoves.filter(move => {
      const nextHead = { x: compHead.x + move.x, y: compHead.y + move.y };
      if (nextHead.x < 0 || nextHead.x >= canvasWidth || nextHead.y < 0 || nextHead.y >= canvasHeight) return false;
      if (compSnakeRef.current.some(seg => seg.x === nextHead.x && seg.y === nextHead.y)) return false;
      if (userSnakeRef.current.some(seg => seg.x === nextHead.x && seg.y === nextHead.y)) return false;
      return true;
    });

    if (safeMoves.length === 0) return;

    let bestMove = safeMoves[0];
    let minDist = Infinity;

    safeMoves.forEach(move => {
      const nextHead = { x: compHead.x + move.x, y: compHead.y + move.y };
      const dist = Math.hypot(nextHead.x - coin.x, nextHead.y - coin.y);
      if (dist < minDist) {
        minDist = dist;
        bestMove = move;
      }
    });

    compDirectionRef.current = bestMove;
  };

  const updatePhysics = () => {
    userDirectionRef.current = nextUserDirectionRef.current;
    const userSnake = userSnakeRef.current;
    const userHead = { x: userSnake[0].x + userDirectionRef.current.x, y: userSnake[0].y + userDirectionRef.current.y };

    updateCompDirection();
    const compSnake = compSnakeRef.current;
    const compHead = { x: compSnake[0].x + compDirectionRef.current.x, y: compSnake[0].y + compDirectionRef.current.y };

    const cols = Math.floor(canvasWidth / boxSize);
    const rows = Math.floor(canvasHeight / boxSize);

    let userEats = false;
    if (Math.abs(userHead.x - coinRef.current.x) < 5 && Math.abs(userHead.y - coinRef.current.y) < 5) {
      userEats = true;
      userScoreRef.current += 10;
      soundManager.playEat();
      particleSystemRef.current.createExplosion(userHead.x + boxSize / 2, userHead.y + boxSize / 2, '#00ffff');
      particleSystemRef.current.createSmoke(userHead.x, userHead.y);
      coinRef.current = generateCoin(cols, rows);
      speedRef.current = Math.max(80, speedRef.current * 0.99);
    }

    let compEats = false;
    if (Math.abs(compHead.x - coinRef.current.x) < 5 && Math.abs(compHead.y - coinRef.current.y) < 5) {
      compEats = true;
      compScoreRef.current += 10;
      soundManager.playEat();
      particleSystemRef.current.createExplosion(compHead.x + boxSize / 2, compHead.y + boxSize / 2, '#ff4444');
      coinRef.current = generateCoin(cols, rows);
      speedRef.current = Math.max(80, speedRef.current * 0.99);
    }

    if (isCollision(userHead, userSnake)) {
      soundManager.playCrash();
      onGameOver('Computer');
      stopGameLoop();
      return;
    }

    for (let segment of compSnake) {
      if (userHead.x === segment.x && userHead.y === segment.y) {
        soundManager.playCrash();
        onGameOver('Computer');
        stopGameLoop();
        return;
      }
    }

    if (isCollision(compHead, compSnake)) {
      soundManager.playCrash();
      particleSystemRef.current.createExplosion(compHead.x, compHead.y, '#ff4444', 30);
      onGameOver('User');
      stopGameLoop();
      return;
    }

    for (let segment of userSnake) {
      if (compHead.x === segment.x && compHead.y === segment.y) {
        soundManager.playCrash();
        particleSystemRef.current.createExplosion(compHead.x, compHead.y, '#00ffff', 30);
        onGameOver('User');
        stopGameLoop();
        return;
      }
    }

    userSnakeRef.current.unshift(userHead);
    compSnakeRef.current.unshift(compHead);

    if (!userEats) userSnakeRef.current.pop();
    if (!compEats) compSnakeRef.current.pop();

    updateScores(userScoreRef.current, compScoreRef.current);
  }

  const loop = (time: number) => {
    if (!isRunningRef.current) return;

    const deltaTime = time - lastTimeRef.current;
    lastTimeRef.current = time;

    particleSystemRef.current.update(canvasWidth, canvasHeight);

    timeAccumulatorRef.current += deltaTime;
    if (timeAccumulatorRef.current > speedRef.current) {
      updatePhysics();
      timeAccumulatorRef.current = 0;
      soundManager.playMove();
    }

    draw();
    requestRef.current = requestAnimationFrame(loop);
  };

  useImperativeHandle(ref, () => ({
    playGame: () => {
      if (!isRunningRef.current) {
        isRunningRef.current = true;
        soundManager.startBackgroundMusic();
        lastTimeRef.current = performance.now();
        requestRef.current = requestAnimationFrame(loop);
      }
    },
    stopGame: () => {
      stopGameLoop();
    },
    restartGame: () => {
      stopGameLoop();
      const startX = 5 * boxSize;
      const startY = 5 * boxSize;
      userSnakeRef.current = [{ x: startX, y: startY }];
      compSnakeRef.current = [{ x: startX + 10 * boxSize, y: startY + 10 * boxSize }];
      userDirectionRef.current = { x: baseBoxSize, y: 0 };
      nextUserDirectionRef.current = { x: baseBoxSize, y: 0 };
      compDirectionRef.current = { x: -baseBoxSize, y: 0 };

      const cols = Math.floor(canvasWidth / boxSize);
      const rows = Math.floor(canvasHeight / boxSize);
      coinRef.current = generateCoin(cols, rows);

      userScoreRef.current = 0;
      compScoreRef.current = 0;
      timeAccumulatorRef.current = 0;
      speedRef.current = initialGameSpeed;
      particleSystemRef.current = new ParticleSystem();
      particleSystemRef.current.createDust(canvasWidth, canvasHeight, 50);

      updateScores(0, 0);
      setTimeout(draw, 0);
    },
    changeDirection: (dir: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT') => {
      const currentDir = userDirectionRef.current;
      if (dir === 'UP' && currentDir.y === 0) {
        nextUserDirectionRef.current = { x: 0, y: -boxSize };
      } else if (dir === 'DOWN' && currentDir.y === 0) {
        nextUserDirectionRef.current = { x: 0, y: boxSize };
      } else if (dir === 'LEFT' && currentDir.x === 0) {
        nextUserDirectionRef.current = { x: -boxSize, y: 0 };
      } else if (dir === 'RIGHT' && currentDir.x === 0) {
        nextUserDirectionRef.current = { x: boxSize, y: 0 };
      }
    }
  }));

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;
    if (Math.abs(deltaX) < 30 && Math.abs(deltaY) < 30) return;

    const currentDir = userDirectionRef.current;
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX > 0 && currentDir.x === 0) nextUserDirectionRef.current = { x: boxSize, y: 0 };
      else if (deltaX < 0 && currentDir.x === 0) nextUserDirectionRef.current = { x: -boxSize, y: 0 };
    } else {
      if (deltaY > 0 && currentDir.y === 0) nextUserDirectionRef.current = { x: 0, y: boxSize };
      else if (deltaY < 0 && currentDir.y === 0) nextUserDirectionRef.current = { x: 0, y: -boxSize };
    }
    touchStartRef.current = null;
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
      }

      const currentDir = userDirectionRef.current;
      if (e.key === 'ArrowUp' && currentDir.y === 0) {
        nextUserDirectionRef.current = { x: 0, y: -boxSize };
      } else if (e.key === 'ArrowDown' && currentDir.y === 0) {
        nextUserDirectionRef.current = { x: 0, y: boxSize };
      } else if (e.key === 'ArrowLeft' && currentDir.x === 0) {
        nextUserDirectionRef.current = { x: -boxSize, y: 0 };
      } else if (e.key === 'ArrowRight' && currentDir.x === 0) {
        nextUserDirectionRef.current = { x: boxSize, y: 0 };
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div
      ref={containerRef}
      style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <canvas ref={canvasRef} className="game-canvas" />
    </div>
  );
});

export default GameCanvas;
