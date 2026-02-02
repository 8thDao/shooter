import { useContext, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import SocketContext from '../context/SocketContext';

const Dashboard = () => {
    const { user, logout } = useContext(AuthContext);
    const socket = useContext(SocketContext);
    const navigate = useNavigate();
    const [queueStatus, setQueueStatus] = useState('');

    useEffect(() => {
        if (!socket) return;
        socket.on('match_found', (data) => {
            console.log("Match Found:", data);
            setQueueStatus(`MATCH FOUND: ${data.opponent.username.toUpperCase()} // INITIALIZING...`);
            setTimeout(() => {
                navigate(`/game`, { state: { matchId: data.matchId, opponent: data.opponent } });
            }, 1000);
        });
        return () => socket.off('match_found');
    }, [socket, navigate]);

    const joinQueue = (stake) => {
        if (!socket) return;
        setQueueStatus(`SEARCHING FOR OPPONENT // STAKE: ${stake}...`);
        socket.emit('join_queue', { stake });
    };

    return (
        <div className="min-h-screen text-white p-8 relative z-10 font-inter">
            {/* Back Button */}
            <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-neon-blue transition mb-6 relative z-20">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                <span className="font-mono text-sm tracking-wider">BACK TO BASE</span>
            </Link>

            {/* Header */}
            <nav className="flex justify-between items-center mb-16 p-6 bg-glass backdrop-blur-md rounded-xl border border-glass-border shadow-lg">
                <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-neon-blue rounded-full animate-pulse"></div>
                    <h1 className="text-3xl font-bold font-orbitron tracking-widest text-white">
                        SHOOTER <span className="text-neon-blue">V2</span>
                    </h1>
                </div>
                <div className="flex gap-6 items-center">
                    <span className="text-gray-400 font-mono tracking-wide text-sm">AGENT: <span className="text-white">{user?.username.toUpperCase()}</span></span>
                    <Link to="/wallet" className="px-6 py-2 bg-black/40 border border-green-500/50 text-green-400 rounded hover:bg-green-500/10 hover:border-green-400 transition font-mono tracking-wider flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        KES {user?.walletBalance || 0}
                    </Link>
                    <button onClick={logout} className="px-6 py-2 bg-red-900/20 border border-red-500/50 text-red-500 rounded hover:bg-red-900/40 hover:text-red-400 transition font-mono text-sm tracking-wider">
                        DISCONNECT
                    </button>
                </div>
            </nav>

            <div className="max-w-6xl mx-auto">
                <h2 className="text-xl text-neon-blue font-orbitron tracking-[0.2em] mb-8 border-b border-neon-blue/20 pb-4 inline-block">
                    SELECT OPERATION (1V1 MATCH)
                </h2>

                {queueStatus && (
                    <div className="bg-neon-blue/10 border border-neon-blue text-neon-blue p-6 rounded-lg mb-8 text-center animate-pulse font-orbitron tracking-widest text-lg shadow-[0_0_20px_rgba(0,243,255,0.2)]">
                        {queueStatus}
                    </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
                    {[20, 50, 100, 200].map(stake => (
                        <div key={stake} onClick={() => joinQueue(stake)}
                            className="group relative bg-glass backdrop-blur-sm p-8 rounded-2xl border border-glass-border cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:-translate-y-2 hover:border-neon-blue/50 hover:shadow-[0_0_30px_rgba(0,0,0,0.5)] overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-neon-blue to-transparent opacity-0 group-hover:opacity-100 transition duration-500"></div>

                            <div className="flex flex-col items-center relative z-10">
                                <span className="text-xs text-gray-500 font-mono mb-2 tracking-widest group-hover:text-neon-blue transition">ENTRY STAKE</span>
                                <span className="text-5xl font-bold text-white mb-6 font-orbitron drop-shadow-lg group-hover:text-neon-blue transition duration-300">{stake}</span>

                                <div className="w-full h-px bg-gray-700/50 mb-6 group-hover:bg-neon-blue/30 transition"></div>

                                <button className="w-full py-3 bg-white/5 border border-white/10 rounded group-hover:bg-neon-blue group-hover:text-black group-hover:border-neon-blue transition-all duration-300 font-bold tracking-widest font-orbitron text-sm">
                                    DEPLOY
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="bg-glass backdrop-blur-md rounded-xl border border-glass-border p-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-neon-purple rounded-full filter blur-[80px] opacity-20"></div>
                    <h2 className="text-xl text-gray-300 font-orbitron tracking-[0.2em] mb-6 flex items-center gap-3">
                        <span className="w-2 h-2 bg-gray-500 rounded-sm"></span>
                        OPERATION HISTORY
                    </h2>
                    <div className="bg-black/40 rounded-lg p-8 text-center border border-white/5">
                        <p className="text-gray-500 font-mono text-sm tracking-wide">NO RECENT OPERATIONS LOGGED.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
