import { Link, useLocation } from 'react-router-dom';
import GameCanvas from '../components/GameCanvas';
import { useContext, useState, useEffect, useRef } from 'react';
import SocketContext from '../context/SocketContext';

const TURN_DURATION = 10; // seconds per turn
const TOTAL_ROUNDS = 3;
const WINS_NEEDED = 2;

const GamePage = () => {
    const location = useLocation();
    const socket = useContext(SocketContext);
    const { matchId, opponent } = location.state || {};

    // Round state
    const [currentRound, setCurrentRound] = useState(1);
    const [roundScore, setRoundScore] = useState(0);
    const [opponentRoundScore, setOpponentRoundScore] = useState(0);
    const [myRoundWins, setMyRoundWins] = useState(0);
    const [opponentRoundWins, setOpponentRoundWins] = useState(0);

    // Turn state
    const [isMyTurn, setIsMyTurn] = useState(false);
    const [turnTimeLeft, setTurnTimeLeft] = useState(TURN_DURATION);
    const [waitingForOpponent, setWaitingForOpponent] = useState(true);
    const [currentTurnPlayer, setCurrentTurnPlayer] = useState(null); // 'p1' or 'p2'
    const [amIPlayer1, setAmIPlayer1] = useState(false);

    // Game flow state
    const [showRoundResult, setShowRoundResult] = useState(false);
    const [roundWinner, setRoundWinner] = useState(null);
    const [matchEnded, setMatchEnded] = useState(false);
    const [matchResult, setMatchResult] = useState(null);
    const [gameStarted, setGameStarted] = useState(false);

    const timerRef = useRef(null);
    const scoreRef = useRef(0);

    // Keep scoreRef in sync with roundScore
    useEffect(() => {
        scoreRef.current = roundScore;
    }, [roundScore]);

    // Turn Timer
    useEffect(() => {
        if (!isMyTurn || matchEnded || showRoundResult) {
            clearInterval(timerRef.current);
            return;
        }

        setTurnTimeLeft(TURN_DURATION);
        timerRef.current = setInterval(() => {
            setTurnTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timerRef.current);
                    handleTurnEnd();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timerRef.current);
    }, [isMyTurn, currentRound, matchEnded, showRoundResult]);

    // Handle turn end
    const handleTurnEnd = () => {
        if (!socket || !matchId) return;

        setIsMyTurn(false);
        setWaitingForOpponent(true);

        // Disable shooting
        if (window.setCanShoot) {
            window.setCanShoot(false);
        }

        // Emit turn_end event to server
        socket.emit('turn_end', {
            matchId,
            score: scoreRef.current,
            round: currentRound
        });
    };

    // Socket event listeners
    useEffect(() => {
        if (!socket) return;

        // Determine if I'm player 1 or 2
        socket.on('match_ready', (data) => {
            setAmIPlayer1(data.youAreP1);
            setGameStarted(true);
        });

        // My turn starts
        socket.on('turn_start', (data) => {
            setIsMyTurn(true);
            setWaitingForOpponent(false);
            setCurrentTurnPlayer(data.player);
            setTurnTimeLeft(TURN_DURATION);

            // Enable shooting
            if (window.setCanShoot) {
                window.setCanShoot(true);
            }

            // Reset my score for this turn if it's a new round
            if (data.newRound) {
                setRoundScore(0);
                if (window.resetGameScore) {
                    window.resetGameScore();
                }
            }
        });

        // Waiting for opponent's turn
        socket.on('turn_waiting', (data) => {
            setIsMyTurn(false);
            setWaitingForOpponent(true);
            setCurrentTurnPlayer(data.player);
            setTurnTimeLeft(TURN_DURATION);

            // Disable shooting
            if (window.setCanShoot) {
                window.setCanShoot(false);
            }
        });

        // Score updates during round (opponent's score)
        socket.on('score_update', (data) => {
            if (data.userId === socket.io?.opts?.query?.userId) {
                setRoundScore(data.score);
            } else {
                setOpponentRoundScore(data.score);
            }
        });

        // Round result from server
        socket.on('round_result', (data) => {
            const myUserId = socket.io?.opts?.query?.userId;

            if (data.winnerId === myUserId) {
                setRoundWinner('me');
            } else if (data.winnerId === 'draw') {
                setRoundWinner('draw');
            } else {
                setRoundWinner('opponent');
            }

            setMyRoundWins(data.myWins);
            setOpponentRoundWins(data.oppWins);
            setShowRoundResult(true);
            setIsMyTurn(false);
            setWaitingForOpponent(false);
        });

        // Next round starting
        socket.on('next_round', (data) => {
            setTimeout(() => {
                setCurrentRound(data.round);
                setRoundScore(0);
                setOpponentRoundScore(0);
                setShowRoundResult(false);
                setRoundWinner(null);

                // Reset game engine score
                if (window.resetGameScore) {
                    window.resetGameScore();
                }
            }, 2000);
        });

        // Match ended
        socket.on('match_ended', (data) => {
            const myUserId = socket.io?.opts?.query?.userId;
            setMatchEnded(true);
            setMatchResult({
                isWinner: data.winnerId === myUserId,
                prize: data.prize
            });

            setTimeout(() => {
                window.location.href = '/';
            }, 4000);
        });

        return () => {
            socket.off('match_ready');
            socket.off('turn_start');
            socket.off('turn_waiting');
            socket.off('score_update');
            socket.off('round_result');
            socket.off('next_round');
            socket.off('match_ended');
        };
    }, [socket]);

    // Expose score functions to GameEngine
    useEffect(() => {
        window.updateGameScore = (newScore) => {
            setRoundScore(newScore);
        };
        window.resetGameScore = () => {
            setRoundScore(0);
        };
        return () => {
            delete window.updateGameScore;
            delete window.resetGameScore;
        };
    }, []);

    // Render round wins as circles
    const RoundWinIndicator = ({ wins, color }) => (
        <div className="flex gap-1">
            {[0, 1].map(i => (
                <div
                    key={i}
                    className={`w-3 h-3 rounded-full border-2 ${i < wins
                            ? `${color} border-transparent`
                            : 'bg-transparent border-gray-600'
                        }`}
                />
            ))}
        </div>
    );

    if (!matchId) {
        return (
            <div className="h-screen flex flex-col items-center justify-center bg-black text-white relative z-10">
                <div className="absolute inset-0 z-0 bg-cover bg-center opacity-30 pointer-events-none" style={{ backgroundImage: "url('/bg-grid.png')" }}></div>
                <div className="p-8 bg-glass backdrop-blur-md rounded-xl border border-red-500/30 text-center animate-pulse relative z-20">
                    <h2 className="text-2xl mb-4 font-orbitron text-red-500 tracking-widest">OPERATION ABORTED</h2>
                    <p className="font-mono text-gray-400 mb-6">NO ACTIVE MATCH ID DETECTED</p>
                    <Link to="/match" className="px-6 py-3 bg-red-900/50 border border-red-500 text-red-200 rounded hover:bg-red-500 hover:text-white transition font-orbitron text-sm tracking-widest">
                        RETURN TO BASE
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full h-screen bg-black relative overflow-hidden">
            {/* Waiting for Opponent's Turn Overlay */}
            {waitingForOpponent && !showRoundResult && !matchEnded && gameStarted && (
                <div className="absolute inset-0 z-[90] bg-black/60 flex items-center justify-center pointer-events-none">
                    <div className="text-center">
                        <div className="text-4xl font-orbitron font-bold text-yellow-400 mb-4 animate-pulse">
                            OPPONENT'S TURN
                        </div>
                        <div className="text-gray-400 font-mono">Wait for your turn...</div>
                    </div>
                </div>
            )}

            {/* Your Turn Indicator */}
            {isMyTurn && !showRoundResult && !matchEnded && (
                <div className="absolute top-1/2 left-4 z-[80] transform -translate-y-1/2">
                    <div className="px-4 py-2 bg-green-500/20 border border-green-500 rounded-lg animate-pulse">
                        <span className="text-green-400 font-orbitron font-bold tracking-widest">YOUR TURN!</span>
                    </div>
                </div>
            )}

            {/* Round Result Overlay */}
            {showRoundResult && !matchEnded && (
                <div className="absolute inset-0 z-[100] bg-black/80 flex items-center justify-center">
                    <div className="text-center animate-pulse">
                        <div className="text-2xl text-gray-400 font-mono mb-4">ROUND {currentRound} COMPLETE</div>
                        <div className={`text-6xl font-orbitron font-bold mb-4 ${roundWinner === 'me' ? 'text-green-400' :
                                roundWinner === 'opponent' ? 'text-red-400' : 'text-yellow-400'
                            }`}>
                            {roundWinner === 'me' ? 'YOU WIN ROUND!' :
                                roundWinner === 'opponent' ? 'OPPONENT WINS!' : 'DRAW!'}
                        </div>
                        <div className="text-gray-500 font-mono text-xl">
                            {roundScore} - {opponentRoundScore}
                        </div>
                    </div>
                </div>
            )}

            {/* Match End Overlay */}
            {matchEnded && matchResult && (
                <div className="absolute inset-0 z-[100] bg-black/90 flex items-center justify-center">
                    <div className="text-center">
                        <div className={`text-7xl font-orbitron font-bold mb-6 ${matchResult.isWinner ? 'text-green-400' : 'text-red-400'
                            }`}>
                            {matchResult.isWinner ? 'VICTORY!' : 'DEFEAT!'}
                        </div>
                        {matchResult.isWinner && (
                            <div className="text-3xl text-yellow-400 font-orbitron mb-4">
                                +KES {matchResult.prize}
                            </div>
                        )}
                        <div className="text-gray-500 font-mono">Returning to base...</div>
                    </div>
                </div>
            )}

            {/* Top HUD Bar */}
            <div className="absolute top-0 left-0 right-0 z-50 flex justify-between items-start p-4">
                {/* Left - Round & Turn Info */}
                <div className="px-6 py-4 bg-glass backdrop-blur-md border border-glass-border rounded-lg shadow-[0_0_20px_rgba(0,243,255,0.15)]">
                    <div className="flex items-center gap-3 mb-1">
                        <div className={`w-2 h-2 rounded-full ${isMyTurn ? 'bg-green-400' : 'bg-yellow-400'} animate-pulse`}></div>
                        <span className="font-orbitron font-bold text-neon-blue tracking-widest text-xs">ROUND {currentRound}/{TOTAL_ROUNDS}</span>
                    </div>
                    <div className="font-mono text-white text-lg tracking-wide">
                        VS: <span className="text-neon-purple font-bold drop-shadow-md">{opponent?.username?.toUpperCase() || 'UNKNOWN'}</span>
                    </div>
                    <div className="w-full h-px bg-gradient-to-r from-neon-blue/50 to-transparent mt-2"></div>
                </div>

                {/* Center - Turn Timer */}
                <div className="px-8 py-4 bg-glass backdrop-blur-md border border-glass-border rounded-lg text-center">
                    <div className="text-xs text-gray-400 font-mono mb-1">
                        {isMyTurn ? 'YOUR TIME' : "OPPONENT'S TIME"}
                    </div>
                    <div className={`text-4xl font-orbitron font-bold tracking-wider ${isMyTurn
                            ? (turnTimeLeft <= 3 ? 'text-red-500 animate-pulse' : 'text-green-400')
                            : 'text-yellow-400'
                        }`}>
                        0:{turnTimeLeft.toString().padStart(2, '0')}
                    </div>
                </div>

                {/* Right - Scores & Round Wins */}
                <div className="px-6 py-4 bg-glass backdrop-blur-md border border-glass-border rounded-lg">
                    <div className="text-xs text-gray-400 font-mono mb-2 text-center">ROUND SCORE</div>
                    <div className="flex gap-6 items-center">
                        <div className="text-center">
                            <div className="text-3xl font-orbitron font-bold text-neon-blue">{roundScore}</div>
                            <div className="text-xs text-gray-500 font-mono mb-1">YOU</div>
                            <RoundWinIndicator wins={myRoundWins} color="bg-neon-blue" />
                        </div>
                        <div className="text-2xl text-gray-600 font-bold">VS</div>
                        <div className="text-center">
                            <div className="text-3xl font-orbitron font-bold text-red-500">{opponentRoundScore}</div>
                            <div className="text-xs text-gray-500 font-mono mb-1">OPP</div>
                            <RoundWinIndicator wins={opponentRoundWins} color="bg-red-500" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom HUD - Instructions */}
            <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-50">
                <div className="px-6 py-3 bg-glass backdrop-blur-md border border-glass-border rounded-lg text-center">
                    <span className="text-gray-400 font-mono text-xs tracking-wider">
                        {isMyTurn ? 'SHOOT TARGETS NOW!' : 'WAIT FOR YOUR TURN'}
                    </span>
                </div>
            </div>

            {/* Crosshair */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none">
                <div className={`w-1 h-1 rounded-full shadow-[0_0_10px_rgba(255,0,0,0.8)] ${isMyTurn ? 'bg-red-500' : 'bg-gray-600'}`}></div>
                <div className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-6 h-6 border rounded-full ${isMyTurn ? 'border-red-500/50' : 'border-gray-600/50'}`}></div>
            </div>

            {/* Canvas */}
            <GameCanvas matchId={matchId} socket={socket} onScoreUpdate={setRoundScore} />
        </div>
    );
};

export default GamePage;
