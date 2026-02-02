import { Link } from 'react-router-dom';
import { useState, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';

const Wallet = () => {
    const { refreshUser, user } = useContext(AuthContext);
    const [amount, setAmount] = useState('');
    const [withdrawAmount, setWithdrawAmount] = useState('');
    const [status, setStatus] = useState('');
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('deposit');

    const handleDeposit = async () => {
        if (!amount || amount <= 0) return;
        setLoading(true);
        setStatus('INITIATING M-PESA STK PUSH...');

        try {
            const res = await axios.post('http://localhost:5000/api/wallet/deposit', {
                amount: parseFloat(amount),
                phoneNumber: user?.phoneNumber || '254700000000'
            });

            setStatus(res.data.message.toUpperCase());

            setTimeout(async () => {
                await refreshUser();
                setStatus('TRANSACTION COMPLETE: BALANCE UPDATED.');
                setLoading(false);
                setAmount('');
            }, 3500);

        } catch (err) {
            console.error(err);
            setStatus('TRANSACTION FAILED: NETWORK ERROR.');
            setLoading(false);
        }
    };

    const handleWithdraw = async () => {
        if (!withdrawAmount || withdrawAmount <= 0) return;
        setLoading(true);
        setStatus('INITIATING M-PESA B2C TRANSFER...');

        try {
            const res = await axios.post('http://localhost:5000/api/wallet/withdraw', {
                amount: parseFloat(withdrawAmount),
                phoneNumber: user?.phoneNumber || '254700000000'
            });

            setStatus(res.data.message.toUpperCase());
            await refreshUser();
            setWithdrawAmount('');
            setLoading(false);

        } catch (err) {
            console.error(err);
            const errorMsg = err.response?.data?.message || 'NETWORK ERROR';
            setStatus(`WITHDRAWAL FAILED: ${errorMsg.toUpperCase()}`);
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen text-white p-8 relative z-10 flex flex-col items-center pt-20">
            <Link to="/" className="absolute top-8 left-8 text-gray-400 hover:text-white transition font-mono tracking-widest text-sm flex items-center gap-2 group">
                <span className="group-hover:-translate-x-1 transition-transform">❮</span> RETURN TO BASE
            </Link>

            <h1 className="text-4xl font-bold font-orbitron tracking-widest text-neon-purple mb-2 drop-shadow-[0_0_10px_rgba(188,19,254,0.5)]">
                DIGITAL WALLET
            </h1>
            <p className="text-gray-500 font-mono mb-12 text-sm tracking-wider">SECURE TRANSACTION TERMINAL</p>

            <div className="w-full max-w-lg bg-glass backdrop-blur-md p-10 rounded-2xl border border-glass-border shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-neon-blue rounded-full filter blur-[60px] opacity-20"></div>

                <h2 className="text-sm text-gray-400 font-mono tracking-widest mb-2 text-center">CURRENT BALANCE</h2>
                <div className="text-center mb-8 text-5xl font-bold font-orbitron tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-white via-green-400 to-green-600 drop-shadow-sm">
                    KES {user?.walletBalance || 0}
                </div>

                {/* Tab Buttons */}
                <div className="flex mb-6 border border-gray-700 rounded-lg overflow-hidden">
                    <button
                        onClick={() => setActiveTab('deposit')}
                        className={`flex-1 py-3 font-orbitron text-sm tracking-widest transition ${activeTab === 'deposit' ? 'bg-green-600 text-white' : 'bg-black/40 text-gray-400 hover:text-white'}`}
                    >
                        DEPOSIT
                    </button>
                    <button
                        onClick={() => setActiveTab('withdraw')}
                        className={`flex-1 py-3 font-orbitron text-sm tracking-widest transition ${activeTab === 'withdraw' ? 'bg-red-600 text-white' : 'bg-black/40 text-gray-400 hover:text-white'}`}
                    >
                        WITHDRAW
                    </button>
                </div>

                {status && (
                    <div className={`p-4 mb-6 rounded border font-mono text-xs tracking-wider text-center ${status.includes('FAILED') || status.includes('INSUFFICIENT') ? 'bg-red-900/30 border-red-500 text-red-400' : 'bg-green-900/30 border-green-500 text-green-400'}`}>
                        {status}
                    </div>
                )}

                {activeTab === 'deposit' ? (
                    <div className="space-y-6">
                        <div className="group">
                            <label className="text-xs text-neon-blue font-mono mb-2 block opacity-80">DEPOSIT AMOUNT (KES)</label>
                            <input
                                type="number"
                                placeholder="0.00"
                                className="w-full p-4 bg-black/60 rounded border border-gray-700 text-white placeholder-gray-600 focus:border-neon-blue focus:shadow-[0_0_15px_rgba(0,243,255,0.2)] focus:outline-none transition-all font-mono text-xl tracking-widest text-right"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                            />
                        </div>

                        <button
                            onClick={handleDeposit}
                            disabled={loading}
                            className={`w-full py-4 font-bold rounded font-orbitron tracking-[0.2em] transition-all duration-300 relative overflow-hidden group ${loading ? 'bg-gray-700 cursor-not-allowed opacity-50' : 'bg-gradient-to-r from-green-700 to-green-600 hover:from-green-500 hover:to-green-400 hover:shadow-[0_0_20px_rgba(74,222,128,0.4)]'}`}
                        >
                            <span className="relative z-10">{loading ? 'PROCESSING...' : 'INITIATE STK PUSH'}</span>
                        </button>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div className="group">
                            <label className="text-xs text-red-400 font-mono mb-2 block opacity-80">WITHDRAW AMOUNT (KES)</label>
                            <input
                                type="number"
                                placeholder="0.00"
                                className="w-full p-4 bg-black/60 rounded border border-gray-700 text-white placeholder-gray-600 focus:border-red-500 focus:shadow-[0_0_15px_rgba(255,0,0,0.2)] focus:outline-none transition-all font-mono text-xl tracking-widest text-right"
                                value={withdrawAmount}
                                onChange={(e) => setWithdrawAmount(e.target.value)}
                            />
                        </div>

                        <button
                            onClick={handleWithdraw}
                            disabled={loading}
                            className={`w-full py-4 font-bold rounded font-orbitron tracking-[0.2em] transition-all duration-300 relative overflow-hidden group ${loading ? 'bg-gray-700 cursor-not-allowed opacity-50' : 'bg-gradient-to-r from-red-700 to-red-600 hover:from-red-500 hover:to-red-400 hover:shadow-[0_0_20px_rgba(255,100,100,0.4)]'}`}
                        >
                            <span className="relative z-10">{loading ? 'PROCESSING...' : 'WITHDRAW TO M-PESA'}</span>
                        </button>
                    </div>
                )}

                <p className="text-center text-xs text-gray-500 font-mono mt-6">
                    SECURED BY M-PESA DARAJA API
                </p>
            </div>
        </div>
    );
};

export default Wallet;
