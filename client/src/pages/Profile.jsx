import { useContext } from 'react';
import { Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const Profile = () => {
    const { user } = useContext(AuthContext);

    return (
        <div className="min-h-screen text-white p-8 relative z-10 font-inter">
            {/* Background */}
            <div className="absolute inset-0 z-0 bg-cover bg-center opacity-30 pointer-events-none" style={{ backgroundImage: "url('/bg-grid.png')" }}></div>

            {/* Back Button */}
            <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-neon-blue transition mb-8 relative z-20">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                <span className="font-mono text-sm tracking-wider">BACK TO BASE</span>
            </Link>

            <div className="max-w-2xl mx-auto relative z-20">
                {/* Header */}
                <div className="flex items-center gap-4 mb-12">
                    <div className="w-3 h-3 bg-neon-purple rounded-full animate-pulse"></div>
                    <h1 className="text-3xl font-bold font-orbitron tracking-widest text-white">
                        AGENT <span className="text-neon-purple">IDENTITY</span>
                    </h1>
                </div>

                {/* Profile Card */}
                <div className="bg-glass backdrop-blur-md rounded-2xl border border-glass-border p-8">
                    <div className="flex items-center gap-6 mb-8">
                        <div className="w-20 h-20 bg-gradient-to-br from-neon-purple to-neon-blue rounded-full flex items-center justify-center">
                            <span className="text-3xl font-bold font-orbitron text-white">
                                {user?.username?.charAt(0)?.toUpperCase()}
                            </span>
                        </div>
                        <div>
                            <h2 className="text-2xl font-orbitron tracking-wider text-white">{user?.username?.toUpperCase()}</h2>
                            <p className="text-gray-500 font-mono text-sm">Agent ID: {user?.id?.slice(0, 8)}...</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="flex justify-between items-center p-4 bg-black/30 rounded-lg border border-white/5">
                            <span className="text-gray-400 font-mono text-sm">WALLET BALANCE</span>
                            <span className="text-green-400 font-orbitron tracking-wider">KES {user?.walletBalance || 0}</span>
                        </div>
                        <div className="flex justify-between items-center p-4 bg-black/30 rounded-lg border border-white/5">
                            <span className="text-gray-400 font-mono text-sm">STATUS</span>
                            <span className="text-neon-blue font-mono">ACTIVE</span>
                        </div>
                        <div className="flex justify-between items-center p-4 bg-black/30 rounded-lg border border-white/5">
                            <span className="text-gray-400 font-mono text-sm">MATCHES PLAYED</span>
                            <span className="text-white font-orbitron">{user?.matchHistory?.length || 0}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
