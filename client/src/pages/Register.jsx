import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const Register = () => {
    const [formData, setFormData] = useState({ username: '', password: '', phoneNumber: '' });
    const { register } = useContext(AuthContext);
    const navigate = useNavigate();
    const [error, setError] = useState('');

    const onSubmit = async (e) => {
        e.preventDefault();
        try {
            await register(formData.username, formData.password, formData.phoneNumber);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        }
    };

    return (
        <div className="flex flex-col items-center justify-center h-screen w-full relative z-10">
            <div className="absolute inset-0 z-0 bg-cover bg-center opacity-30 pointer-events-none" style={{ backgroundImage: "url('/bg-grid.png')" }}></div>

            <div className="p-10 bg-glass backdrop-blur-md rounded-2xl border border-glass-border shadow-2xl w-full max-w-md animate-float relative z-20">
                <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-neon-purple w-20 h-1 blur-xl opacity-70"></div>
                <h2 className="text-4xl font-bold mb-8 text-center text-transparent bg-clip-text bg-gradient-to-r from-neon-purple to-neon-blue font-orbitron tracking-widest drop-shadow-md">
                    NEW AGENT
                </h2>

                {error && (
                    <div className="bg-red-900/50 border border-red-500 text-red-200 p-3 rounded mb-6 text-center text-sm font-mono tracking-wide">
                        [ERROR]: {error}
                    </div>
                )}

                <form onSubmit={onSubmit} className="flex flex-col gap-5">
                    <div className="group">
                        <label className="text-xs text-neon-blue font-mono mb-1 block opacity-70 group-hover:opacity-100 transition">AGENT_ID</label>
                        <input
                            type="text"
                            placeholder="Choose Username"
                            className="w-full p-4 rounded bg-black/60 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-neon-blue focus:shadow-[0_0_15px_rgba(0,243,255,0.3)] transition-all duration-300 font-mono tracking-wider"
                            value={formData.username}
                            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        />
                    </div>
                    <div className="group">
                        <label className="text-xs text-green-400 font-mono mb-1 block opacity-70 group-hover:opacity-100 transition">COMMS_LINK (M-PESA)</label>
                        <input
                            type="text"
                            placeholder="Phone Number (e.g. 2547...)"
                            className="w-full p-4 rounded bg-black/60 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-green-400 focus:shadow-[0_0_15px_rgba(74,222,128,0.3)] transition-all duration-300 font-mono tracking-wider"
                            value={formData.phoneNumber}
                            onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                        />
                    </div>
                    <div className="group">
                        <label className="text-xs text-neon-purple font-mono mb-1 block opacity-70 group-hover:opacity-100 transition">SECURE_KEY</label>
                        <input
                            type="password"
                            placeholder="Set Password"
                            className="w-full p-4 rounded bg-black/60 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-neon-purple focus:shadow-[0_0_15px_rgba(188,19,254,0.3)] transition-all duration-300 font-mono tracking-wider"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        />
                    </div>
                    <button
                        type="submit"
                        className="mt-4 p-4 bg-gradient-to-r from-purple-900 to-blue-900 hover:from-neon-purple hover:to-neon-blue border border-neon-purple/30 text-white font-bold rounded font-orbitron tracking-[0.2em] transition-all duration-300 transform hover:scale-105 hover:shadow-glow group relative overflow-hidden"
                    >
                        <span className="relative z-10">INITIALIZE</span>
                        <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                    </button>
                </form>
                <p className="mt-8 text-center text-gray-400 text-sm font-mono">
                    ALREADY REGISTERED? <Link to="/login" className="text-neon-blue hover:text-white hover:underline decoration-neon-blue underline-offset-4 transition-colors">ACCESS SYSTEM</Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
