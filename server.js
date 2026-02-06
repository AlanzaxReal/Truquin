const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);
const path = require('path');

app.use(express.static('public'));

const games = new Map();

class TrucoGame {
    constructor(gameId) {
        this.gameId = gameId;
        this.players = [];
        this.deck = [];
        this.currentRound = 0;
        this.roundsWon = [0, 0];
        this.scores = [0, 0];
        this.handValue = 3;
        this.playedCards = [];
        this.currentPlayerIndex = 0;
        this.manilha = null;
        this.trucoCalled = false;
        this.waitingForResponse = false;
        this.firstRound = true;
        this.roundResults = [];
        this.started = false;
        this.turnTimeout = null;
    }

    addPlayer(socketId, name) {
        if (this.players.length >= 6) return false;
        
        const team = this.players.length < 3 ? 0 : 1;
        this.players.push({
            socketId,
            name,
            team,
            hand: [],
            connected: true
        });
        
        return true;
    }

    removePlayer(socketId) {
        const index = this.players.findIndex(p => p.socketId === socketId);
        if (index !== -1) {
            this.players.splice(index, 1);
            return true;
        }
        return false;
    }

    canStart() {
        return this.players.length === 6 && !this.started;
    }

    start() {
        if (!this.canStart()) return false;
        this.started = true;
        this.createDeck();
        this.dealCards();
        this.setManilha();
        return true;
    }

    createDeck() {
        const SUITS = ['♥', '♠', '♦', '♣'];
        const VALUES = ['4', '5', '6', '7', 'Q', 'J', 'K', 'A', '2', '3'];
        
        this.deck = [];
        for (let suit of SUITS) {
            for (let value of VALUES) {
                this.deck.push({ value, suit });
            }
        }
    }

    shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    dealCards() {
        this.shuffle(this.deck);
        this.players.forEach((player, i) => {
            player.hand = this.deck.slice(i * 3, i * 3 + 3);
        });
    }

    setManilha() {
        const VALUES = ['4', '5', '6', '7', 'Q', 'J', 'K', 'A', '2', '3'];
        const viraIndex = Math.floor(Math.random() * this.deck.length);
        const vira = this.deck[viraIndex];
        const valueIndex = VALUES.indexOf(vira.value);
        this.manilha = VALUES[(valueIndex + 1) % VALUES.length];
    }

    getCardPower(card) {
        const VALUES = ['4', '5', '6', '7', 'Q', 'J', 'K', 'A', '2', '3'];
        const MANILHA_ORDER = ['♣', '♥', '♠', '♦'];
        
        if (card.value === this.manilha) {
            return 100 + MANILHA_ORDER.indexOf(card.suit);
        }
        return VALUES.indexOf(card.value);
    }

    playCard(socketId, cardIndex, hidden = false) {
        const playerIndex = this.players.findIndex(p => p.socketId === socketId);
        if (playerIndex === -1 || playerIndex !== this.currentPlayerIndex) {
            return { success: false, error: 'Não é sua vez' };
        }

        const player = this.players[playerIndex];
        if (cardIndex >= player.hand.length) {
            return { success: false, error: 'Carta inválida' };
        }

        const card = player.hand[cardIndex];
        this.playedCards.push({
            card,
            playerIndex,
            playerName: player.name,
            team: player.team,
            hidden: hidden // Track if card was played hidden
        });

        player.hand.splice(cardIndex, 1);

        if (this.playedCards.length === 6) {
            setTimeout(() => this.evaluateRound(), 2000);
        } else {
            this.currentPlayerIndex = (this.currentPlayerIndex + 1) % 6;
        }

        return { success: true };
    }

    evaluateRound() {
        const team1Cards = this.playedCards.filter(pc => pc.team === 0);
        const team2Cards = this.playedCards.filter(pc => pc.team === 1);
        
        const team1Max = Math.max(...team1Cards.map(pc => this.getCardPower(pc.card)));
        const team2Max = Math.max(...team2Cards.map(pc => this.getCardPower(pc.card)));
        
        let result;
        if (team1Max > team2Max) {
            this.roundsWon[0]++;
            result = 'Time 1 venceu a rodada!';
        } else if (team2Max > team1Max) {
            this.roundsWon[1]++;
            result = 'Time 2 venceu a rodada!';
        } else {
            result = 'Rodada empatada!';
        }
        
        this.roundResults.push(result);
        this.currentRound++;
        this.playedCards = [];
        this.firstRound = false;

        if (this.currentRound < 3 && !this.checkHandWinner()) {
            // Continue to next round
        } else {
            this.endHand();
        }
    }

    checkHandWinner() {
        if (this.roundsWon[0] >= 2) return 0;
        if (this.roundsWon[1] >= 2) return 1;
        if (this.currentRound === 3) {
            if (this.roundsWon[0] > this.roundsWon[1]) return 0;
            if (this.roundsWon[1] > this.roundsWon[0]) return 1;
        }
        return null;
    }

    endHand() {
        const winner = this.checkHandWinner();
        if (winner !== null) {
            this.scores[winner] += this.handValue;
            
            if (this.scores[winner] < 12) {
                setTimeout(() => this.newHand(), 3000);
            }
        } else {
            setTimeout(() => this.newHand(), 3000);
        }
    }

    newHand() {
        this.currentRound = 0;
        this.roundsWon = [0, 0];
        this.handValue = 3;
        this.playedCards = [];
        this.trucoCalled = false;
        this.waitingForResponse = false;
        this.firstRound = true;
        this.roundResults = [];
        this.createDeck();
        this.dealCards();
        this.setManilha();
    }

    callTruco(socketId) {
        const playerIndex = this.players.findIndex(p => p.socketId === socketId);
        if (playerIndex === -1) return { success: false };

        if (this.handValue >= 12) return { success: false, error: 'Valor máximo atingido' };

        this.trucoCalled = true;
        this.waitingForResponse = true;
        this.trucoCallerTeam = this.players[playerIndex].team;

        return { success: true };
    }

    respondTruco(socketId, accept) {
        const playerIndex = this.players.findIndex(p => p.socketId === socketId);
        if (playerIndex === -1) return { success: false };

        const respondingTeam = this.players[playerIndex].team;
        if (respondingTeam === this.trucoCallerTeam) {
            return { success: false, error: 'Não pode responder seu próprio truco' };
        }

        if (accept) {
            this.handValue = this.handValue === 3 ? 6 : (this.handValue === 6 ? 9 : 12);
        } else {
            this.scores[this.trucoCallerTeam] += this.handValue;
            if (this.scores[this.trucoCallerTeam] < 12) {
                setTimeout(() => this.newHand(), 2000);
            }
        }

        this.waitingForResponse = false;
        this.trucoCalled = false;

        return { success: true, accept };
    }

    getGameState() {
        return {
            players: this.players.map(p => ({
                name: p.name,
                team: p.team,
                handSize: p.hand.length,
                connected: p.connected
            })),
            currentRound: this.currentRound,
            roundsWon: this.roundsWon,
            scores: this.scores,
            handValue: this.handValue,
            playedCards: this.playedCards,
            currentPlayerIndex: this.currentPlayerIndex,
            manilha: this.manilha,
            waitingForResponse: this.waitingForResponse,
            firstRound: this.firstRound,
            roundResults: this.roundResults,
            started: this.started
        };
    }

    getPlayerState(socketId) {
        const player = this.players.find(p => p.socketId === socketId);
        return {
            ...this.getGameState(),
            myHand: player ? player.hand : [],
            myTeam: player ? player.team : null,
            myIndex: this.players.findIndex(p => p.socketId === socketId)
        };
    }
}

io.on('connection', (socket) => {
    console.log('Jogador conectado:', socket.id);

    socket.on('createGame', (playerName) => {
        const gameId = Math.random().toString(36).substring(7).toUpperCase();
        const game = new TrucoGame(gameId);
        game.addPlayer(socket.id, playerName);
        games.set(gameId, game);
        
        socket.join(gameId);
        socket.emit('gameCreated', { gameId, playerState: game.getPlayerState(socket.id) });
        io.to(gameId).emit('playerJoined', game.getGameState());
    });

    socket.on('joinGame', ({ gameId, playerName }) => {
        const game = games.get(gameId);
        
        if (!game) {
            socket.emit('error', 'Jogo não encontrado');
            return;
        }

        if (game.started) {
            socket.emit('error', 'Jogo já iniciado');
            return;
        }

        if (!game.addPlayer(socket.id, playerName)) {
            socket.emit('error', 'Jogo cheio');
            return;
        }

        socket.join(gameId);
        socket.emit('gameJoined', { gameId, playerState: game.getPlayerState(socket.id) });
        io.to(gameId).emit('playerJoined', game.getGameState());

        if (game.players.length === 6) {
            io.to(gameId).emit('gameReady');
        }
    });

    socket.on('startGame', (gameId) => {
        const game = games.get(gameId);
        if (!game || !game.canStart()) return;

        game.start();
        game.players.forEach(player => {
            io.to(player.socketId).emit('gameStarted', game.getPlayerState(player.socketId));
        });
    });

    socket.on('playCard', ({ gameId, cardIndex, hidden }) => {
        const game = games.get(gameId);
        if (!game) return;

        const result = game.playCard(socket.id, cardIndex, hidden);
        if (result.success) {
            game.players.forEach(player => {
                io.to(player.socketId).emit('gameUpdate', game.getPlayerState(player.socketId));
            });
        } else {
            socket.emit('error', result.error);
        }
    });

    socket.on('callTruco', (gameId) => {
        const game = games.get(gameId);
        if (!game) return;

        const result = game.callTruco(socket.id);
        if (result.success) {
            game.players.forEach(player => {
                io.to(player.socketId).emit('gameUpdate', game.getPlayerState(player.socketId));
            });
        }
    });

    socket.on('respondTruco', ({ gameId, accept }) => {
        const game = games.get(gameId);
        if (!game) return;

        const result = game.respondTruco(socket.id, accept);
        if (result.success) {
            game.players.forEach(player => {
                io.to(player.socketId).emit('gameUpdate', game.getPlayerState(player.socketId));
            });
        }
    });

    socket.on('disconnect', () => {
        console.log('Jogador desconectado:', socket.id);
        
        games.forEach((game, gameId) => {
            if (game.removePlayer(socket.id)) {
                io.to(gameId).emit('playerLeft', game.getGameState());
                
                if (game.players.length === 0) {
                    games.delete(gameId);
                }
            }
        });
    });
});

const PORT = process.env.PORT || 3000;
http.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
    console.log(`Acesse: http://localhost:${PORT}`);
});
