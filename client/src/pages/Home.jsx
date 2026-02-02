import { useContext } from 'react';
import { Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const Home = () => {
    const { user, logout } = useContext(AuthContext);

    return (
        <div className="min-h-screen flex flex-col items-center justify-center relative z-10 font-inter">
            {/* Background Grid */}
            <div className="absolute inset-0 z-0 bg-cover bg-center opacity-30 pointer-events-none" style={{ backgroundImage: "url('/bg-grid.png')" }}></div>

            {/* Glow Effects */}
            <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-neon-purple rounded-full filter blur-[120px] opacity-20"></div>
            <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-neon-blue rounded-full filter blur-[120px] opacity-20"></div>

            {/* Header */}
            <div className="absolute top-6 right-6 flex items-center gap-4">
                <span className="text-gray-400 font-mono text-sm">
                    AGENT: <span className="text-white">{user?.username?.toUpperCase()}</span>
                </span>
                <button
                    onClick={logout}
                    className="px-4 py-2 bg-red-900/20 border border-red-500/50 text-red-500 rounded hover:bg-red-900/40 transition font-mono text-xs tracking-wider"
                >
                    LOGOUT
                </button>
            </div>

            {/* Logo */}
            <div className="mb-16 text-center relative z-20">
                <div className="flex items-center justify-center gap-3 mb-4">
                    <div className="w-3 h-3 bg-neon-blue rounded-full animate-pulse"></div>
                    <h1 className="text-5xl font-bold font-orbitron tracking-widest text-white">
                        SHOOTER <span className="text-neon-blue">V2</span>
                    </h1>
                </div>
                <p className="text-gray-500 font-mono text-sm tracking-widest">TACTICAL OPERATIONS CENTER</p>
            </div>

            {/* Navigation Icons */}
            <div className="flex gap-12 relative z-20">
                {/* Wallet */}
                <Link to="/wallet" className="group flex flex-col items-center">
                    <div className="w-28 h-28 bg-glass backdrop-blur-md rounded-2xl border border-glass-border flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:border-green-500/50 group-hover:shadow-[0_0_30px_rgba(34,197,94,0.3)]">
                        <svg className="w-12 h-12 text-green-400 group-hover:text-green-300 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                        </svg>
                    </div>
                    <span className="mt-4 font-orbitron text-sm tracking-widest text-gray-400 group-hover:text-green-400 transition">WALLET</span>
                    <span className="text-xs text-green-500 font-mono mt-1">KES {user?.walletBalance || 0}</span>
                </Link>

                {/* 1v1 Match */}
                <Link to="/match" className="group flex flex-col items-center">
                    <div className="w-28 h-28 bg-glass backdrop-blur-md rounded-2xl border border-glass-border flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:border-neon-blue/50 group-hover:shadow-[0_0_30px_rgba(0,243,255,0.3)]">
                        <svg className="w-12 h-12 text-neon-blue group-hover:text-white transition" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                    </div>
                    <span className="mt-4 font-orbitron text-sm tracking-widest text-gray-400 group-hover:text-neon-blue transition">1V1 MATCH</span>
                </Link>

                {/* Identity/Profile */}
                <Link to="/profile" className="group flex flex-col items-center">
                    <div className="w-28 h-28 bg-glass backdrop-blur-md rounded-2xl border border-glass-border flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:border-neon-purple/50 group-hover:shadow-[0_0_30px_rgba(188,19,254,0.3)]">
                        <svg className="w-12 h-12 text-neon-purple group-hover:text-white transition" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                    </div>
                    <span className="mt-4 font-orbitron text-sm tracking-widest text-gray-400 group-hover:text-neon-purple transition">IDENTITY</span>
                </Link>
            </div>

            {/* Footer */}
            <div className="absolute bottom-8 text-center">
                <p className="text-gray-600 font-mono text-xs tracking-widest">v2.0 // SECURE CONNECTION</p>
            </div>
        </div>
    );
};

export default Home;
