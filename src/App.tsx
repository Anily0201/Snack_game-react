import React, { useRef, useState } from 'react';
import GameCanvas, { GameHandle } from './components/GameCanvas';
import Overlay from './components/Overlay';

function App() {
  const [userScore, setUserScore] = useState(0);
  const [compScore, setCompScore] = useState(0);
  const [gameState, setGameState] = useState<'start' | 'playing' | 'paused' | 'gameover'>('start');
  const [winner, setWinner] = useState<string | undefined>(undefined);

  const gameCanvasRef = useRef<GameHandle>(null);

  const handlePlay = () => {
    setGameState('playing');
    gameCanvasRef.current?.playGame();
  };

  const handleStop = () => {
    gameCanvasRef.current?.stopGame();
    setGameState('paused');
  };

  const handleRestart = () => {
    gameCanvasRef.current?.restartGame();
    setTimeout(() => {
      gameCanvasRef.current?.playGame();
    }, 100);
    setUserScore(0);
    setCompScore(0);
    setGameState('playing');
  };

  const handleGameOver = (winnerName: string) => {
    setWinner(winnerName);
    setGameState('gameover');
  };

  return (
    <div className="app-container">
      {/* HUD Header */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        padding: '15px 20px',
        boxSizing: 'border-box',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        zIndex: 5,
        background: 'linear-gradient(to bottom, rgba(0,0,0,0.8), transparent)'
      }}>
        <div className="hud-score" style={{ color: '#00ffff' }}>PLAYER <span style={{ fontSize: '1.5em' }}>{userScore}</span></div>

        {gameState === 'playing' && (
          <button
            onClick={handleStop}
            className="neon-button small"
          >
            || PAUSE
          </button>
        )}

        <div className="hud-score" style={{ color: '#ff4444' }}>CPU <span style={{ fontSize: '1.5em' }}>{compScore}</span></div>
      </div>

      {/* Game Area */}
      <Overlay
        gameState={gameState}
        winner={winner}
        score={userScore}
        onPlay={handlePlay}
        onRestart={handleRestart}
        onResume={handlePlay}
      />
      <GameCanvas
        ref={gameCanvasRef}
        updateScores={(user, comp) => {
          setUserScore(user);
          setCompScore(comp);
        }}
        onGameOver={handleGameOver}
        setGameState={setGameState}
      />

      {/* Mobile D-Pad Controls - Only show when playing */}
      {gameState === 'playing' && (
        <div className="mobile-controls">
          <button
            className="d-pad-btn up"
            onTouchStart={() => gameCanvasRef.current?.changeDirection('UP')}
          >▲</button>
          <div className="d-pad-row">
            <button
              className="d-pad-btn left"
              onTouchStart={() => gameCanvasRef.current?.changeDirection('LEFT')}
            >◀</button>
            <button
              className="d-pad-btn down"
              onTouchStart={() => gameCanvasRef.current?.changeDirection('DOWN')}
            >▼</button>
            <button
              className="d-pad-btn right"
              onTouchStart={() => gameCanvasRef.current?.changeDirection('RIGHT')}
            >▶</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
