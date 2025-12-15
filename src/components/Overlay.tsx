import React from 'react';

interface OverlayProps {
    gameState: 'start' | 'playing' | 'paused' | 'gameover';
    winner?: string; // 'User' | 'Computer' | null
    score: number;
    onPlay: () => void;
    onRestart: () => void;
    onResume: () => void;
}

const Overlay: React.FC<OverlayProps> = ({ gameState, winner, score, onPlay, onRestart, onResume }) => {
    if (gameState === 'playing') return null;

    return (
        <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.4)', // Slightly clearer to show game behind
            zIndex: 10,
            backdropFilter: 'blur(2px)'
        }}>

            {/* START SCREEN */}
            {gameState === 'start' && (
                <div className="game-over-card">
                    <h1 style={{
                        fontSize: '4rem',
                        margin: '0 0 10px 0',
                        background: 'linear-gradient(to right, #fff, #00ffff)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        filter: 'drop-shadow(0 0 10px rgba(0,255,255,0.5))'
                    }}>
                        SNAKE
                    </h1>
                    <p style={{
                        fontSize: '1.2rem',
                        marginBottom: '40px',
                        color: '#aaa',
                        letterSpacing: '2px'
                    }}>
                        NEON SPACE EDITION
                    </p>
                    <button className="neon-button primary" onClick={onPlay} onTouchEnd={onPlay}>
                        START MISSION
                    </button>
                </div>
            )}

            {/* PAUSE SCREEN */}
            {gameState === 'paused' && (
                <div className="glass-panel" style={{ textAlign: 'center' }}>
                    <h2 style={{ fontSize: '2.5rem', marginBottom: '30px', color: '#fff', textShadow: '0 0 20px rgba(255,255,255,0.2)' }}>
                        MISSION PAUSED
                    </h2>
                    <div style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
                        <button className="neon-button" onClick={onResume} onTouchEnd={onResume}>
                            RESUME
                        </button>
                        <button className="neon-button" onClick={onRestart} onTouchEnd={onRestart} style={{ borderColor: '#ff4444', color: '#ff4444' }}>
                            ABORT
                        </button>
                    </div>
                </div>
            )}

            {/* GAME OVER CARD */}
            {gameState === 'gameover' && (
                <div className="game-over-card">

                    <div style={{
                        position: 'absolute',
                        top: '-50px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        background: winner === 'User' ? '#00ffff' : '#ff4444',
                        padding: '10px 40px',
                        borderRadius: '30px',
                        boxShadow: winner === 'User' ? '0 0 30px #00ffff' : '0 0 30px #ff4444',
                        color: '#000',
                        fontWeight: '900',
                        fontSize: '1.2rem',
                        letterSpacing: '2px',
                        whiteSpace: 'nowrap'
                    }}>
                        {winner === 'User' ? 'VICTORY' : 'CRITICAL FAILURE'}
                    </div>

                    <h2 style={{
                        fontSize: '5rem',
                        margin: '20px 0 10px 0',
                        color: '#fff',
                        textShadow: '0 10px 30px rgba(0,0,0,0.5)'
                    }}>
                        {score}
                    </h2>
                    <p style={{ margin: '0 0 40px 0', color: '#888', textTransform: 'uppercase', letterSpacing: '4px', fontSize: '0.9rem' }}>
                        Final Field Score
                    </p>

                    <button className="neon-button primary" onClick={onRestart} onTouchEnd={() => window.location.reload()}>
                        RESTART MISSION
                    </button>
                </div>
            )}
        </div>
    );
};

export default Overlay;
