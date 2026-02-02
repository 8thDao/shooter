import { useEffect, useRef } from 'react';
import { GameEngine } from '../game/GameEngine';

const GameCanvas = ({ matchId, socket }) => {
    const canvasRef = useRef(null);
    const engineRef = useRef(null);

    useEffect(() => {
        // Initialize Game Engine
        if (canvasRef.current && !engineRef.current) {
            engineRef.current = new GameEngine(canvasRef.current);
            engineRef.current.init(matchId, socket);

            // Expose engine methods to window for GamePage to call
            window.setCanShoot = (canShoot) => {
                if (engineRef.current) {
                    engineRef.current.setCanShoot(canShoot);
                }
            };
            window.resetGameScore = () => {
                if (engineRef.current) {
                    engineRef.current.resetScore();
                }
            };
        }

        // Cleanup on unmount
        return () => {
            if (engineRef.current) {
                engineRef.current.dispose();
                engineRef.current = null;
            }
            delete window.setCanShoot;
            delete window.resetGameScore;
        };
    }, []);

    return (
        <div className="w-full h-screen relative">
            <canvas
                ref={canvasRef}
                className="w-full h-full block touch-none"
            />
            {/* HUD Overlay - Can be React components or rendered by Three.js */}
            <div id="react-hud" className="absolute top-0 left-0 w-full h-full pointer-events-none">
                {/* React-based HUD elements can go here if we migrate HUD from Three.js */}
            </div>
        </div>
    );
};

export default GameCanvas;
