const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

// Initialize database (this loads the config on startup)
const db = require('./config/database');
const User = require('./models/User');

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/wallet', require('./routes/wallet'));

// Socket.io Setup
const io = new Server(server, {
    cors: {
        origin: ["http://localhost:5173", "http://localhost:5174", "http://localhost:5175"],
        methods: ["GET", "POST"]
    }
});

// Matchmaking Queue
let matchmakingQueue = [];
let activeMatches = {};

io.on('connection', (socket) => {
    console.log('User connected:', socket.id, socket.handshake.query.username);

    // Join Matchmaking
    socket.on('join_queue', async ({ stake }) => {
        const userId = socket.handshake.query.userId;

        // Check Balance
        try {
            const user = await User.findById(userId);
            if (!user || user.walletBalance < stake) {
                socket.emit('match_error', { message: 'Insufficient funds for this stake' });
                return;
            }
        } catch (err) {
            console.error(err);
            return;
        }

        console.log(`${socket.handshake.query.username} joined queue for ${stake}`);

        const opponentIndex = matchmakingQueue.findIndex(p => p.stake === stake && p.userId !== userId);

        if (opponentIndex !== -1) {
            // Match Found!
            const opponent = matchmakingQueue.splice(opponentIndex, 1)[0];
            const matchId = `match_${Date.now()}`;

            // Deduct Stakes
            try {
                // Deduct from P2 (Current Socket)
                await User.updateBalance(userId, -stake);
                // Deduct from P1 (Opponent)
                await User.updateBalance(opponent.userId, -stake);
            } catch (err) {
                console.error("Betting Error", err);
                return;
            }

            // Create Match Room
            socket.join(matchId);
            io.sockets.sockets.get(opponent.socketId)?.join(matchId);

            activeMatches[matchId] = {
                id: matchId,
                currentRound: 1,
                currentTurn: 'p1', // p1 goes first
                p1: { id: opponent.userId, socket: opponent.socketId, username: opponent.username, turnScore: 0, roundWins: 0 },
                p2: { id: userId, socket: socket.id, username: socket.handshake.query.username, turnScore: 0, roundWins: 0 },
                stake: stake,
                totalPot: stake * 2,
                turnsCompleted: 0 // 0 = no turns, 1 = p1 done, 2 = both done
            };

            // Notify Players - Send each player their specific opponent info
            const opponentSocket = io.sockets.sockets.get(opponent.socketId);
            if (opponentSocket) {
                opponentSocket.emit('match_found', {
                    matchId,
                    opponent: { username: socket.handshake.query.username }
                });
            }
            socket.emit('match_found', {
                matchId,
                opponent: { username: opponent.username }
            });

            // Start game after short delay with turn-based system
            setTimeout(() => {
                const match = activeMatches[matchId];
                if (!match) return;

                // Notify both players of their roles
                const p1Sock = io.sockets.sockets.get(match.p1.socket);
                const p2Sock = io.sockets.sockets.get(match.p2.socket);

                if (p1Sock) {
                    p1Sock.emit('match_ready', { youAreP1: true });
                    p1Sock.emit('turn_start', { player: 'p1', round: 1, newRound: true });
                }
                if (p2Sock) {
                    p2Sock.emit('match_ready', { youAreP1: false });
                    p2Sock.emit('turn_waiting', { player: 'p1', round: 1 });
                }

                console.log(`Match ${matchId} started. P1's turn.`);
            }, 500);
        } else {
            matchmakingQueue.push({
                socketId: socket.id,
                userId: userId,
                username: socket.handshake.query.username,
                stake: stake
            });
        }
    });

    // Game Events (Shoot, Hit)
    socket.on('player_shoot', ({ matchId, position, direction }) => {
        socket.to(matchId).emit('opponent_shoot', { position, direction });
    });

    socket.on('player_hit', ({ matchId, score }) => {
        if (!activeMatches[matchId]) return;
        const match = activeMatches[matchId];
        const userId = socket.handshake.query.userId;

        // Store turn score on match
        if (match.p1.id === userId) {
            match.p1.turnScore = score;
        } else if (match.p2.id === userId) {
            match.p2.turnScore = score;
        }

        io.to(matchId).emit('score_update', { userId, score });
    });

    // Handle turn end (turn-based system)
    socket.on('turn_end', async ({ matchId, score, round }) => {
        if (!activeMatches[matchId]) return;
        const match = activeMatches[matchId];
        const userId = socket.handshake.query.userId;

        // Store the player's final turn score
        if (match.p1.id === userId) {
            match.p1.turnScore = score;
            match.turnsCompleted = 1;
            console.log(`P1 turn ended with score: ${score}`);
        } else if (match.p2.id === userId) {
            match.p2.turnScore = score;
            match.turnsCompleted = 2;
            console.log(`P2 turn ended with score: ${score}`);
        }

        const p1Socket = io.sockets.sockets.get(match.p1.socket);
        const p2Socket = io.sockets.sockets.get(match.p2.socket);

        // Check if P1 just finished (switch to P2's turn)
        if (match.turnsCompleted === 1) {
            match.currentTurn = 'p2';

            // P2's turn starts
            if (p2Socket) {
                p2Socket.emit('turn_start', { player: 'p2', round: match.currentRound, newRound: false });
            }
            // P1 now waits
            if (p1Socket) {
                p1Socket.emit('turn_waiting', { player: 'p2', round: match.currentRound });
            }

            console.log(`Switching to P2's turn in round ${match.currentRound}`);
        }
        // Check if P2 just finished (round is complete)
        else if (match.turnsCompleted === 2) {
            const p1Score = match.p1.turnScore || 0;
            const p2Score = match.p2.turnScore || 0;

            console.log(`Round ${match.currentRound} complete: P1=${p1Score}, P2=${p2Score}`);

            // Determine round winner
            let roundWinnerId = null;
            if (p1Score > p2Score) {
                roundWinnerId = match.p1.id;
                match.p1.roundWins++;
            } else if (p2Score > p1Score) {
                roundWinnerId = match.p2.id;
                match.p2.roundWins++;
            } else {
                roundWinnerId = 'draw';
            }

            // Send round result to both players (with swapped perspective)
            if (p1Socket) {
                p1Socket.emit('round_result', {
                    winnerId: roundWinnerId,
                    myWins: match.p1.roundWins,
                    oppWins: match.p2.roundWins,
                    round: match.currentRound
                });
            }
            if (p2Socket) {
                p2Socket.emit('round_result', {
                    winnerId: roundWinnerId,
                    myWins: match.p2.roundWins,
                    oppWins: match.p1.roundWins,
                    round: match.currentRound
                });
            }

            // Check if match is over (first to 2 wins)
            if (match.p1.roundWins >= 2 || match.p2.roundWins >= 2) {
                const winnerId = match.p1.roundWins >= 2 ? match.p1.id : match.p2.id;
                const prize = match.totalPot * 0.9;

                try {
                    await User.updateBalance(winnerId, prize);
                    console.log(`Match ended! Paid ${prize} to winner ${winnerId}`);
                } catch (err) {
                    console.error("Match payout error:", err);
                }

                setTimeout(() => {
                    io.to(matchId).emit('match_ended', { winnerId, prize });
                    delete activeMatches[matchId];
                }, 2500);
            } else {
                // Start next round
                match.currentRound++;
                match.currentTurn = 'p1';
                match.turnsCompleted = 0;
                match.p1.turnScore = 0;
                match.p2.turnScore = 0;

                // Delay then start P1's turn for new round
                setTimeout(() => {
                    io.to(matchId).emit('next_round', { round: match.currentRound });

                    // After next_round, start P1's turn
                    setTimeout(() => {
                        if (p1Socket) {
                            p1Socket.emit('turn_start', { player: 'p1', round: match.currentRound, newRound: true });
                        }
                        if (p2Socket) {
                            p2Socket.emit('turn_waiting', { player: 'p1', round: match.currentRound });
                        }
                    }, 2500); // Wait for next_round animation
                }, 2000);
            }
        }
    });

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
        matchmakingQueue = matchmakingQueue.filter(p => p.socketId !== socket.id);
    });
});

app.get('/', (req, res) => {
    res.send('Shooter Game Backend Running - LowDB Edition');
});

// Health check endpoint
app.get('/health', (req, res) => {
    const userCount = db.get('users').size().value();
    res.json({
        status: 'ok',
        database: 'lowdb',
        users: userCount
    });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
