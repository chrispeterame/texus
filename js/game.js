class Card {
    constructor(suit, value) {
        this.suit = suit;
        this.value = value;
    }

    getDisplayValue() {
        const valueMap = {
            11: 'J',
            12: 'Q',
            13: 'K',
            14: 'A'
        };
        return valueMap[this.value] || this.value;
    }

    getSuitSymbol() {
        const suitMap = {
            'hearts': '♥',
            'diamonds': '♦',
            'clubs': '♣',
            'spades': '♠'
        };
        return suitMap[this.suit];
    }

    isRed() {
        return this.suit === 'hearts' || this.suit === 'diamonds';
    }
}

class Deck {
    constructor() {
        this.cards = [];
        this.reset();
    }

    reset() {
        this.cards = [];
        const suits = ['hearts', 'diamonds', 'clubs', 'spades'];
        for (let suit of suits) {
            for (let value = 2; value <= 14; value++) {
                this.cards.push(new Card(suit, value));
            }
        }
    }

    shuffle() {
        for (let i = this.cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
        }
    }

    deal() {
        return this.cards.pop();
    }
}

class HandEvaluator {
    static evaluateHand(cards) {
        const allCards = [...cards];
        const combinations = this.getCombinations(allCards, 5);
        let bestHand = null;
        let bestScore = -1;

        for (let combo of combinations) {
            const result = this.evaluateFiveCards(combo);
            if (result.score > bestScore) {
                bestScore = result.score;
                bestHand = result;
            }
        }

        return bestHand;
    }

    static getCombinations(arr, k) {
        if (k === 1) return arr.map(el => [el]);
        const result = [];
        for (let i = 0; i <= arr.length - k; i++) {
            const head = arr[i];
            const tailCombos = this.getCombinations(arr.slice(i + 1), k - 1);
            for (let combo of tailCombos) {
                result.push([head, ...combo]);
            }
        }
        return result;
    }

    static evaluateFiveCards(cards) {
        const values = cards.map(c => c.value).sort((a, b) => b - a);
        const suits = cards.map(c => c.suit);

        const isFlush = suits.every(s => s === suits[0]);
        const isStraight = this.isStraight(values);
        const valueCounts = this.getValueCounts(values);
        const counts = Object.values(valueCounts).sort((a, b) => b - a);

        if (isFlush && isStraight) {
            return {
                rank: '同花顺',
                score: 9000000 + values[0],
                highCard: values[0]
            };
        }

        if (counts[0] === 4) {
            const fourValue = parseInt(Object.keys(valueCounts).find(k => valueCounts[k] === 4));
            const kicker = values.find(v => v !== fourValue);
            return {
                rank: '四条',
                score: 8000000 + fourValue * 100 + kicker,
                highCard: fourValue
            };
        }

        if (counts[0] === 3 && counts[1] === 2) {
            const threeValue = parseInt(Object.keys(valueCounts).find(k => valueCounts[k] === 3));
            const pairValue = parseInt(Object.keys(valueCounts).find(k => valueCounts[k] === 2));
            return {
                rank: '葫芦',
                score: 7000000 + threeValue * 100 + pairValue,
                highCard: threeValue
            };
        }

        if (isFlush) {
            return {
                rank: '同花',
                score: 6000000 + this.getHighCardScore(values),
                highCard: values[0]
            };
        }

        if (isStraight) {
            return {
                rank: '顺子',
                score: 5000000 + values[0],
                highCard: values[0]
            };
        }

        if (counts[0] === 3) {
            const threeValue = parseInt(Object.keys(valueCounts).find(k => valueCounts[k] === 3));
            const kickers = values.filter(v => v !== threeValue);
            return {
                rank: '三条',
                score: 4000000 + threeValue * 10000 + this.getHighCardScore(kickers),
                highCard: threeValue
            };
        }

        if (counts[0] === 2 && counts[1] === 2) {
            const pairs = Object.keys(valueCounts).filter(k => valueCounts[k] === 2).map(Number).sort((a, b) => b - a);
            const kicker = values.find(v => v !== pairs[0] && v !== pairs[1]);
            return {
                rank: '两对',
                score: 3000000 + pairs[0] * 10000 + pairs[1] * 100 + kicker,
                highCard: pairs[0]
            };
        }

        if (counts[0] === 2) {
            const pairValue = parseInt(Object.keys(valueCounts).find(k => valueCounts[k] === 2));
            const kickers = values.filter(v => v !== pairValue);
            return {
                rank: '一对',
                score: 2000000 + pairValue * 10000 + this.getHighCardScore(kickers),
                highCard: pairValue
            };
        }

        return {
            rank: '高牌',
            score: 1000000 + this.getHighCardScore(values),
            highCard: values[0]
        };
    }

    static isStraight(values) {
        const sorted = [...values].sort((a, b) => b - a);
        for (let i = 0; i < sorted.length - 1; i++) {
            if (sorted[i] - sorted[i + 1] !== 1) {
                if (sorted[0] === 14 && sorted[1] === 5 && sorted[2] === 4 && sorted[3] === 3 && sorted[4] === 2) {
                    return true;
                }
                return false;
            }
        }
        return true;
    }

    static getValueCounts(values) {
        const counts = {};
        for (let v of values) {
            counts[v] = (counts[v] || 0) + 1;
        }
        return counts;
    }

    static getHighCardScore(values) {
        const sorted = [...values].sort((a, b) => b - a);
        let score = 0;
        for (let i = 0; i < sorted.length; i++) {
            score += sorted[i] * Math.pow(15, sorted.length - 1 - i);
        }
        return score;
    }
}

class Player {
    constructor(id, name, chips, isHuman = false) {
        this.id = id;
        this.name = name;
        this.chips = chips;
        this.isHuman = isHuman;
        this.cards = [];
        this.currentBet = 0;
        this.totalBetThisRound = 0;
        this.isFolded = false;
        this.isAllIn = false;
    }

    resetForNewHand() {
        this.cards = [];
        this.currentBet = 0;
        this.totalBetThisRound = 0;
        this.isFolded = false;
        this.isAllIn = false;
    }

    placeBet(amount) {
        const actualBet = Math.min(amount, this.chips);
        this.chips -= actualBet;
        this.currentBet += actualBet;
        this.totalBetThisRound += actualBet;
        if (this.chips === 0) {
            this.isAllIn = true;
        }
        return actualBet;
    }

    fold() {
        this.isFolded = true;
    }
}

class AIPlayer extends Player {
    constructor(id, name, chips) {
        super(id, name, chips, false);
        this.aggression = Math.random() * 0.2 + 0.15;
        this.bluffChance = Math.random() * 0.08 + 0.02;
    }

    makeDecision(gameState) {
        const { currentBet, communityCards, pot, isPreFlop } = gameState;
        const callAmount = currentBet - this.currentBet;
        
        const handStrength = this.evaluateHandStrength(communityCards, isPreFlop);
        const potOdds = callAmount > 0 ? (pot + callAmount) / callAmount : Infinity;
        
        const isBluffing = Math.random() < this.bluffChance;
        const effectiveStrength = isBluffing ? Math.min(handStrength + 0.15, 1.0) : handStrength;
        
        if (callAmount === 0) {
            if (isPreFlop) {
                if (effectiveStrength > 0.75) {
                    const raiseSize = this.calculateRaiseSize(currentBet, effectiveStrength, pot);
                    if (raiseSize > 0 && raiseSize > currentBet) {
                        return { action: 'raise', amount: raiseSize };
                    }
                }
                
                if (effectiveStrength > 0.5 && Math.random() < this.aggression * 0.3) {
                    const minRaise = currentBet + 20;
                    if (minRaise <= this.chips + this.currentBet) {
                        return { action: 'raise', amount: minRaise };
                    }
                }
                
                return { action: 'check' };
            } else {
                if (effectiveStrength > 0.7) {
                    const raiseSize = this.calculateRaiseSize(currentBet, effectiveStrength, pot);
                    if (raiseSize > 0 && raiseSize > currentBet) {
                        return { action: 'raise', amount: raiseSize };
                    }
                }
                
                if (effectiveStrength > 0.55 && Math.random() < this.aggression * 0.5) {
                    const minRaise = currentBet + 40;
                    if (minRaise <= this.chips + this.currentBet) {
                        return { action: 'raise', amount: Math.min(minRaise, this.chips + this.currentBet) };
                    }
                }
                
                return { action: 'check' };
            }
        }
        
        if (handStrength < 0.15 && !isBluffing) {
            if (callAmount <= this.chips * 0.02 && potOdds > 15) {
                return { action: 'call', amount: callAmount };
            }
            return { action: 'fold' };
        }
        
        if (effectiveStrength > 0.75) {
            const raiseSize = this.calculateRaiseSize(currentBet, effectiveStrength, pot);
            if (raiseSize > currentBet && raiseSize <= this.chips + this.currentBet) {
                return { action: 'raise', amount: raiseSize };
            }
            return { action: 'call', amount: callAmount };
        }
        
        if (effectiveStrength > 0.55) {
            if (Math.random() < this.aggression * 0.25 && callAmount < this.chips * 0.15) {
                const raiseSize = Math.max(currentBet * 1.3, currentBet + 40);
                if (raiseSize <= this.chips + this.currentBet) {
                    return { action: 'raise', amount: Math.min(raiseSize, this.chips + this.currentBet) };
                }
            }
            
            if (callAmount <= this.chips * 0.2) {
                return { action: 'call', amount: callAmount };
            }
            if (potOdds > 10) {
                return { action: 'call', amount: callAmount };
            }
            return { action: 'fold' };
        }
        
        if (handStrength > 0.3) {
            if (callAmount <= this.chips * 0.08) {
                return { action: 'call', amount: callAmount };
            }
            if (potOdds > 15) {
                return { action: 'call', amount: callAmount };
            }
            return { action: 'fold' };
        }
        
        if (callAmount <= this.chips * 0.03) {
            return { action: 'call', amount: callAmount };
        }
        
        return { action: 'fold' };
    }

    calculateRaiseSize(currentBet, handStrength, pot) {
        const minRaise = currentBet + 20;
        const maxRaise = this.chips + this.currentBet;
        
        if (maxRaise <= currentBet) {
            return 0;
        }
        
        if (handStrength > 0.92) {
            const allInChance = Math.random() < 0.15;
            if (allInChance) {
                return maxRaise;
            }
            return Math.min(currentBet * 2, maxRaise);
        }
        
        if (handStrength > 0.8) {
            const potRaise = pot * 0.4;
            const betRaise = currentBet * 1.75;
            return Math.min(Math.max(minRaise, Math.max(potRaise, betRaise)), maxRaise);
        }
        
        if (handStrength > 0.7) {
            const potRaise = pot * 0.25;
            const betRaise = currentBet * 1.4;
            return Math.min(Math.max(minRaise, Math.max(potRaise, betRaise)), maxRaise);
        }
        
        return Math.min(minRaise, maxRaise);
    }

    evaluateHandStrength(communityCards, isPreFlop) {
        if (isPreFlop) {
            return this.evaluatePreFlopStrength();
        }

        const allCards = [...this.cards, ...communityCards];
        const hand = HandEvaluator.evaluateHand(allCards);
        
        const baseStrength = this.getBaseHandStrength(hand.rank);
        
        const kickerBonus = this.calculateKickerBonus(hand, allCards);
        const drawPotential = this.calculateDrawPotential(allCards, communityCards);
        
        return Math.min(baseStrength + kickerBonus + drawPotential, 1.0);
    }

    getBaseHandStrength(rank) {
        const rankScores = {
            '高牌': 0.08,
            '一对': 0.25,
            '两对': 0.45,
            '三条': 0.55,
            '顺子': 0.7,
            '同花': 0.75,
            '葫芦': 0.85,
            '四条': 0.93,
            '同花顺': 1.0
        };
        return rankScores[rank] || 0.08;
    }

    calculateKickerBonus(hand, allCards) {
        const values = allCards.map(c => c.value).sort((a, b) => b - a);
        const highCard = values[0];
        
        if (hand.rank === '一对' || hand.rank === '高牌') {
            if (highCard >= 14) return 0.1;
            if (highCard >= 13) return 0.07;
            if (highCard >= 12) return 0.05;
            if (highCard >= 11) return 0.03;
            if (highCard >= 10) return 0.02;
        }
        
        if (hand.rank === '两对') {
            if (hand.highCard >= 12) return 0.05;
            if (hand.highCard >= 10) return 0.03;
        }
        
        if (hand.rank === '三条') {
            if (hand.highCard >= 10) return 0.03;
        }
        
        return 0;
    }

    calculateDrawPotential(allCards, communityCards) {
        if (communityCards.length >= 5) return 0;
        
        let bonus = 0;
        
        const suitCounts = { hearts: 0, diamonds: 0, clubs: 0, spades: 0 };
        for (let card of allCards) {
            suitCounts[card.suit]++;
        }
        
        const maxSuitCount = Math.max(...Object.values(suitCounts));
        if (maxSuitCount === 4) {
            bonus += 0.08;
        }
        
        const values = allCards.map(c => c.value).sort((a, b) => a - b);
        const uniqueValues = [...new Set(values)];
        const gaps = this.countStraightGaps(uniqueValues);
        
        if (gaps <= 1 && uniqueValues.length >= 4) {
            bonus += 0.06;
        }
        
        return bonus;
    }

    countStraightGaps(values) {
        if (values.length < 4) return 99;
        
        let minGaps = 99;
        for (let i = 0; i <= values.length - 4; i++) {
            const window = values.slice(i, i + 4);
            const gap = window[3] - window[0] - 3;
            minGaps = Math.min(minGaps, gap);
            
            if (window.includes(14) && window.includes(2) && window.includes(3) && window.includes(4)) {
                return 0;
            }
        }
        
        return minGaps;
    }

    evaluatePreFlopStrength() {
        const card1 = this.cards[0];
        const card2 = this.cards[1];
        
        const highCard = Math.max(card1.value, card2.value);
        const lowCard = Math.min(card1.value, card2.value);
        const isPair = card1.value === card2.value;
        const isSuited = card1.suit === card2.suit;
        const gap = highCard - lowCard;

        if (isPair) {
            if (highCard >= 14) return 0.92;
            if (highCard >= 13) return 0.85;
            if (highCard >= 12) return 0.78;
            if (highCard >= 11) return 0.7;
            if (highCard >= 10) return 0.62;
            if (highCard >= 9) return 0.55;
            if (highCard >= 7) return 0.45;
            if (highCard >= 5) return 0.35;
            return 0.28;
        }

        const connectorBonus = gap <= 1 ? 0.05 : (gap <= 2 ? 0.02 : 0);
        const suitedBonus = isSuited ? 0.03 : 0;
        
        if (highCard >= 14) {
            if (lowCard >= 13) return 0.8 + suitedBonus + connectorBonus;
            if (lowCard >= 12) return 0.72 + suitedBonus + connectorBonus;
            if (lowCard >= 11) return 0.65 + suitedBonus + connectorBonus;
            if (lowCard >= 10) return 0.58 + suitedBonus + connectorBonus;
            return 0.42 + suitedBonus;
        }

        if (highCard >= 13) {
            if (lowCard >= 12) return 0.68 + suitedBonus + connectorBonus;
            if (lowCard >= 11) return 0.6 + suitedBonus + connectorBonus;
            if (lowCard >= 10) return 0.52 + suitedBonus + connectorBonus;
            return 0.35 + suitedBonus;
        }

        if (highCard >= 12) {
            if (lowCard >= 11) return 0.62 + suitedBonus + connectorBonus;
            if (lowCard >= 10) return 0.54 + suitedBonus + connectorBonus;
            return 0.3 + suitedBonus;
        }

        if (highCard >= 11) {
            if (lowCard >= 10) return 0.55 + suitedBonus + connectorBonus;
            if (lowCard >= 9) return 0.45 + suitedBonus + connectorBonus;
            return 0.28 + suitedBonus;
        }

        if (highCard >= 10) {
            if (lowCard >= 9) return 0.45 + suitedBonus + connectorBonus;
            if (lowCard >= 8) return 0.38 + suitedBonus + connectorBonus;
            return 0.25 + suitedBonus;
        }

        if (gap <= 2 && highCard >= 7) {
            return 0.25 + suitedBonus + connectorBonus;
        }

        return 0.1;
    }
}

class TexasHoldemGame {
    constructor() {
        this.deck = new Deck();
        this.players = [];
        this.communityCards = [];
        this.pot = 0;
        this.currentBet = 0;
        this.handNumber = 1;
        this.smallBlind = 10;
        this.bigBlind = 20;
        this.dealerPosition = 0;
        this.currentPlayerIndex = 0;
        this.gamePhase = 'idle';
        this.lastRaiserIndex = -1;
        this.isWaitingForPlayer = false;
        this.bettingRoundStartIndex = -1;
        this.playersActedThisRound = new Set();
        this.animatedCommunityCardsCount = 0;
        this.holeCardsAnimated = false;

        this.initializePlayers();
        this.bindEvents();
        this.disablePlayerActions();
    }

    initializePlayers() {
        this.players = [
            new Player(0, '你', 10000, true),
            new AIPlayer(1, '玩家1', 10000),
            new AIPlayer(2, '玩家2', 10000),
            new AIPlayer(3, '玩家3', 10000),
            new AIPlayer(4, '玩家4', 10000)
        ];
    }

    bindEvents() {
        document.getElementById('start-game-btn').addEventListener('click', () => this.startGame());
        document.getElementById('fold-btn').addEventListener('click', () => this.handlePlayerAction('fold'));
        document.getElementById('call-btn').addEventListener('click', () => this.handlePlayerAction('call'));
        document.getElementById('raise-btn').addEventListener('click', () => this.handlePlayerAction('raise'));
        document.getElementById('next-round-btn').addEventListener('click', () => this.startNewRound());
    }

    startGame() {
        document.getElementById('start-modal').classList.add('hidden');
        this.startNewRound();
    }

    startNewRound() {
        document.getElementById('victory-modal').classList.add('hidden');
        
        if (this.handNumber % 10 === 0 && this.handNumber > 0) {
            this.smallBlind *= 2;
            this.bigBlind *= 2;
            this.logMessage(`盲注翻倍！小盲: ${this.smallBlind}, 大盲: ${this.bigBlind}`);
        }

        this.deck.reset();
        this.deck.shuffle();
        this.communityCards = [];
        this.pot = 0;
        this.currentBet = 0;
        this.lastRaiserIndex = -1;
        this.isWaitingForPlayer = false;
        this.playersActedThisRound = new Set();
        this.animatedCommunityCardsCount = 0;
        this.holeCardsAnimated = false;

        for (let player of this.players) {
            player.resetForNewHand();
        }

        this.dealerPosition = (this.dealerPosition + 1) % 5;
        
        this.postBlinds();
        this.dealHoleCards();
        
        this.gamePhase = 'preflop';
        
        this.bettingRoundStartIndex = this.getNextActivePlayer((this.dealerPosition + 3) % 5);
        this.currentPlayerIndex = this.bettingRoundStartIndex;
        this.lastRaiserIndex = -1;
        this.playersActedThisRound = new Set();
        
        this.updateUI();
        this.holeCardsAnimated = true;
        this.logMessage(`=== 第 ${this.handNumber} 局开始 ===`);
        this.logMessage(`小盲注: ${this.smallBlind}, 大盲注: ${this.bigBlind}`);
        
        setTimeout(() => this.processNextAction(), 500);
    }

    postBlinds() {
        const smallBlindIndex = (this.dealerPosition + 1) % 5;
        const bigBlindIndex = (this.dealerPosition + 2) % 5;

        const smallBlindPlayer = this.players[smallBlindIndex];
        const bigBlindPlayer = this.players[bigBlindIndex];

        smallBlindPlayer.placeBet(this.smallBlind);
        bigBlindPlayer.placeBet(this.bigBlind);

        this.pot += this.smallBlind + this.bigBlind;
        this.currentBet = this.bigBlind;

        this.logMessage(`${smallBlindPlayer.name} 下小盲注 ${this.smallBlind}`);
        this.logMessage(`${bigBlindPlayer.name} 下大盲注 ${this.bigBlind}`);
    }

    dealHoleCards() {
        for (let i = 0; i < 2; i++) {
            for (let player of this.players) {
                if (player.chips > 0 || player.totalBetThisRound === 0) {
                    player.cards.push(this.deck.deal());
                }
            }
        }
    }

    getNextActivePlayer(startIndex) {
        for (let i = 0; i < 5; i++) {
            const index = (startIndex + i) % 5;
            const player = this.players[index];
            if (!player.isFolded && !player.isAllIn) {
                return index;
            }
        }
        return -1;
    }

    getActivePlayersCount() {
        return this.players.filter(p => !p.isFolded).length;
    }

    isBettingRoundComplete() {
        const activePlayers = this.players.filter(p => !p.isFolded && !p.isAllIn);
        
        if (activePlayers.length <= 1) {
            return true;
        }

        const allBetsEqual = activePlayers.every(p => p.currentBet === this.currentBet);
        if (!allBetsEqual) {
            return false;
        }

        if (this.lastRaiserIndex === -1) {
            return this.playersActedThisRound.size >= activePlayers.length;
        } else {
            return this.playersActedThisRound.has(this.lastRaiserIndex);
        }
    }

    processNextAction() {
        if (this.gamePhase === 'showdown' || this.gamePhase === 'idle') {
            return;
        }

        if (this.getActivePlayersCount() <= 1) {
            this.endHand();
            return;
        }

        if (this.isBettingRoundComplete()) {
            this.nextPhase();
            return;
        }

        if (this.currentPlayerIndex === -1) {
            this.endHand();
            return;
        }

        const currentPlayer = this.players[this.currentPlayerIndex];
        
        if (currentPlayer.isHuman) {
            this.isWaitingForPlayer = true;
            this.enablePlayerActions();
            this.logMessage(`轮到 ${currentPlayer.name} 行动`);
        } else {
            this.isWaitingForPlayer = false;
            this.disablePlayerActions();
            setTimeout(() => {
                this.processAIAction(currentPlayer);
            }, 1000);
        }
    }

    processAIAction(player) {
        const gameState = {
            currentBet: this.currentBet,
            communityCards: this.communityCards,
            pot: this.pot,
            isPreFlop: this.gamePhase === 'preflop'
        };

        const decision = player.makeDecision(gameState);
        this.executeAction(player, decision);
    }

    executeAction(player, decision) {
        const { action, amount } = decision;
        const playerIndex = player.id;

        this.playersActedThisRound.add(playerIndex);

        switch (action) {
            case 'fold':
                player.fold();
                this.logMessage(`${player.name} 弃牌`);
                break;

            case 'check':
                this.logMessage(`${player.name} 过牌`);
                break;

            case 'call':
                const callAmount = this.currentBet - player.currentBet;
                if (callAmount > 0) {
                    const actualCall = player.placeBet(callAmount);
                    this.pot += actualCall;
                    this.logMessage(`${player.name} 跟注 ${actualCall}`);
                } else {
                    this.logMessage(`${player.name} 过牌`);
                }
                break;

            case 'raise':
                const raiseTotal = Math.max(amount, this.currentBet + this.bigBlind);
                const raiseAmount = raiseTotal - player.currentBet;
                
                if (raiseAmount > 0) {
                    const actualRaise = player.placeBet(raiseAmount);
                    this.pot += actualRaise;
                    this.currentBet = player.currentBet;
                    this.lastRaiserIndex = playerIndex;
                    this.playersActedThisRound.clear();
                    this.playersActedThisRound.add(playerIndex);
                    this.logMessage(`${player.name} 加注到 ${player.currentBet}`);
                }
                break;
        }

        this.updateUI();
        
        this.currentPlayerIndex = this.getNextActivePlayer((playerIndex + 1) % 5);
        
        setTimeout(() => this.processNextAction(), 300);
    }

    handlePlayerAction(actionType) {
        if (!this.isWaitingForPlayer) {
            this.logMessage('现在不是你的回合！');
            return;
        }

        const player = this.players.find(p => p.isHuman);
        if (!player) {
            return;
        }

        if (player.id !== this.currentPlayerIndex) {
            this.logMessage('现在不是你的回合！');
            return;
        }

        let decision = null;

        switch (actionType) {
            case 'fold':
                decision = { action: 'fold' };
                break;

            case 'call':
                const callAmount = this.currentBet - player.currentBet;
                if (callAmount === 0) {
                    decision = { action: 'check' };
                } else {
                    decision = { action: 'call', amount: callAmount };
                }
                break;

            case 'raise':
                const raiseInput = parseInt(document.getElementById('bet-amount').value) || 0;
                const minRaise = this.currentBet + this.bigBlind;
                const maxRaise = player.chips + player.currentBet;
                const raiseTotal = Math.max(minRaise, Math.min(raiseInput, maxRaise));
                
                if (raiseTotal > player.currentBet) {
                    decision = { action: 'raise', amount: raiseTotal };
                }
                break;
        }

        if (decision) {
            this.isWaitingForPlayer = false;
            this.disablePlayerActions();
            this.executeAction(player, decision);
        }
    }

    nextPhase() {
        for (let player of this.players) {
            player.currentBet = 0;
        }
        this.currentBet = 0;
        this.lastRaiserIndex = -1;
        this.playersActedThisRound = new Set();

        switch (this.gamePhase) {
            case 'preflop':
                this.dealCommunityCards(3);
                this.gamePhase = 'flop';
                this.logMessage('--- 翻牌 ---');
                break;

            case 'flop':
                this.dealCommunityCards(1);
                this.gamePhase = 'turn';
                this.logMessage('--- 转牌 ---');
                break;

            case 'turn':
                this.dealCommunityCards(1);
                this.gamePhase = 'river';
                this.logMessage('--- 河牌 ---');
                break;

            case 'river':
                this.endHand();
                return;
        }

        this.bettingRoundStartIndex = this.getNextActivePlayer((this.dealerPosition + 1) % 5);
        this.currentPlayerIndex = this.bettingRoundStartIndex;
        this.lastRaiserIndex = -1;
        this.playersActedThisRound = new Set();
        
        this.updateUI();
        setTimeout(() => this.processNextAction(), 500);
    }

    dealCommunityCards(count) {
        for (let i = 0; i < count; i++) {
            this.communityCards.push(this.deck.deal());
        }
    }

    endHand() {
        this.gamePhase = 'showdown';
        
        const activePlayers = this.players.filter(p => !p.isFolded);
        
        if (activePlayers.length === 1) {
            const winner = activePlayers[0];
            winner.chips += this.pot;
            this.logMessage(`${winner.name} 赢得 ${this.pot} 筹码!`);
            
            const showdownInfo = [{
                name: winner.name,
                cards: this.formatCards(winner.cards),
                rank: '对手弃牌',
                isWinner: true
            }];
            
            this.showVictory(winner, this.pot, showdownInfo);
        } else {
            this.determineWinners(activePlayers);
        }

        this.handNumber++;
        this.updateUI();
    }

    determineWinners(activePlayers) {
        let bestScore = -1;
        let winners = [];
        let showdownInfo = [];

        for (let player of activePlayers) {
            const allCards = [...player.cards, ...this.communityCards];
            const hand = HandEvaluator.evaluateHand(allCards);
            
            this.logMessage(`${player.name}: ${hand.rank} (${this.formatCards(allCards)})`);
            
            showdownInfo.push({
                name: player.name,
                cards: this.formatCards(allCards),
                rank: hand.rank,
                score: hand.score,
                isWinner: false
            });

            if (hand.score > bestScore) {
                bestScore = hand.score;
                winners = [player];
            } else if (hand.score === bestScore) {
                winners.push(player);
            }
        }

        for (let info of showdownInfo) {
            info.isWinner = winners.some(w => w.name === info.name);
        }
        
        showdownInfo.sort((a, b) => b.score - a.score);

        const winAmount = Math.floor(this.pot / winners.length);
        for (let winner of winners) {
            winner.chips += winAmount;
            this.logMessage(`${winner.name} 赢得 ${winAmount} 筹码!`);
        }

        this.showVictory(winners.length === 1 ? winners[0] : winners, winAmount, showdownInfo);
    }

    formatCards(cards) {
        return cards.map(c => `${c.getDisplayValue()}${c.getSuitSymbol()}`).join(' ');
    }

    showVictory(winner, amount, showdownInfo) {
        const isHumanWin = (winner instanceof Player && winner.isHuman) ||
            (Array.isArray(winner) && winner.some(w => w.isHuman));
        
        let winMessage = '';
        if (isHumanWin) {
            document.getElementById('victory-title').textContent = '恭喜你获胜!';
            winMessage = `你赢得了 <span id="win-amount">${amount}</span> 筹码!`;
        } else if (Array.isArray(winner) && winner.length > 1) {
            document.getElementById('victory-title').textContent = '平局!';
            winMessage = `平分 <span id="win-amount">${amount}</span> 筹码!`;
        } else {
            document.getElementById('victory-title').textContent = `${winner.name} 获胜!`;
            winMessage = `${winner.name} 赢得了 <span id="win-amount">${amount}</span> 筹码!`;
        }
        
        document.getElementById('win-amount').textContent = amount;
        
        if (showdownInfo && showdownInfo.length > 0) {
            let showdownHtml = '<div class="showdown-info"><h3>比牌结果</h3>';
            for (let info of showdownInfo) {
                const isWinner = info.isWinner ? 'winner' : '';
                showdownHtml += `<div class="showdown-player ${isWinner}">
                    <span class="showdown-name">${info.name}</span>
                    <span class="showdown-cards">${info.cards}</span>
                    <span class="showdown-rank">${info.rank}</span>
                </div>`;
            }
            showdownHtml += '</div>';
            
            const messageEl = document.querySelector('#victory-modal p');
            messageEl.innerHTML = winMessage + showdownHtml;
        } else {
            const messageEl = document.querySelector('#victory-modal p');
            messageEl.innerHTML = winMessage;
        }
        
        document.getElementById('victory-modal').classList.remove('hidden');
        
        if (isHumanWin) {
            this.createConfetti();
        }
    }

    createConfetti() {
        const container = document.querySelector('.confetti-container');
        container.innerHTML = '';
        
        const colors = ['#ff6b6b', '#4ecdc4', '#ffd700', '#90ee90', '#ff69b4', '#9370db'];
        
        for (let i = 0; i < 50; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.animationDelay = Math.random() * 2 + 's';
            confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
            container.appendChild(confetti);
        }
    }

    enablePlayerActions() {
        const player = this.players.find(p => p.isHuman);
        if (!player) return;
        
        const callAmount = this.currentBet - player.currentBet;
        
        document.getElementById('fold-btn').disabled = false;
        document.getElementById('call-btn').disabled = false;
        document.getElementById('raise-btn').disabled = player.chips <= 0;
        
        if (callAmount === 0) {
            document.getElementById('call-btn').textContent = '过牌';
        } else {
            document.getElementById('call-btn').textContent = `跟注 (${Math.min(callAmount, player.chips)})`;
        }

        const minRaise = this.currentBet + this.bigBlind;
        const maxRaise = player.chips + player.currentBet;
        document.getElementById('bet-min').textContent = `最小: ${minRaise}`;
        document.getElementById('bet-max').textContent = `最大: ${maxRaise}`;
        document.getElementById('bet-amount').min = minRaise;
        document.getElementById('bet-amount').max = maxRaise;
        document.getElementById('bet-amount').value = Math.max(minRaise, Math.min(this.currentBet * 2, maxRaise));
    }

    disablePlayerActions() {
        document.getElementById('fold-btn').disabled = true;
        document.getElementById('call-btn').disabled = true;
        document.getElementById('raise-btn').disabled = true;
    }

    updateUI() {
        document.getElementById('round-info').textContent = `第 ${this.handNumber} 局`;
        document.getElementById('blind-info').textContent = `小盲: ${this.smallBlind} | 大盲: ${this.bigBlind}`;
        document.getElementById('pot-amount').textContent = this.pot;
        document.getElementById('current-bet').textContent = this.currentBet;

        this.updateCommunityCards();
        this.updatePlayersUI();
        this.updateBlindIndicators();
    }

    updateCommunityCards() {
        const container = document.getElementById('community-cards');
        const existingRealCards = container.querySelectorAll('.card:not(.card-placeholder):not(.back)');
        
        if (existingRealCards.length === this.communityCards.length) {
            return;
        }
        
        container.innerHTML = '';
        for (let i = 0; i < 5; i++) {
            if (i < this.communityCards.length) {
                const card = this.communityCards[i];
                const colorClass = card.isRed() ? 'red' : 'black';
                const animationClass = i >= this.animatedCommunityCardsCount ? 'card-deal' : '';
                container.innerHTML += `<div class="card ${colorClass} ${animationClass}">
                    <div>${card.getDisplayValue()}${card.getSuitSymbol()}</div>
                </div>`;
            } else {
                container.innerHTML += '<div class="card-placeholder"></div>';
            }
        }
        
        this.animatedCommunityCardsCount = this.communityCards.length;
    }

    updatePlayersUI() {
        for (let i = 0; i < 5; i++) {
            const player = this.players[i];
            const playerElement = document.getElementById(`player-${i}`);
            const chipsElement = playerElement.querySelector('.chips-value');
            const betElement = playerElement.querySelector('.bet-value');
            const cardsContainer = playerElement.querySelector('.player-cards');
            const statusElement = playerElement.querySelector('.player-status');

            chipsElement.textContent = player.chips;
            betElement.textContent = player.totalBetThisRound;

            playerElement.classList.remove('active', 'folded');
            if (i === this.currentPlayerIndex && !player.isFolded) {
                playerElement.classList.add('active');
            }
            if (player.isFolded) {
                playerElement.classList.add('folded');
            }

            if (player.isFolded) {
                statusElement.textContent = '已弃牌';
            } else if (player.isAllIn) {
                statusElement.textContent = 'ALL IN';
            } else {
                statusElement.textContent = '';
            }

            if (player.isHuman || this.gamePhase === 'showdown') {
                this.showPlayerCards(cardsContainer, player.cards);
            } else {
                this.showPlayerCardsBack(cardsContainer);
            }
        }
    }

    showPlayerCards(container, cards) {
        const existingCards = container.querySelectorAll('.card:not(.back)');
        
        if (existingCards.length === cards.length && existingCards.length > 0) {
            const firstCard = cards[0];
            const firstExistingCard = existingCards[0];
            if (firstExistingCard.textContent.includes(firstCard.getDisplayValue()) && 
                firstExistingCard.textContent.includes(firstCard.getSuitSymbol())) {
                return;
            }
        }
        
        container.innerHTML = '';
        for (let card of cards) {
            const cardElement = document.createElement('div');
            const animationClass = this.holeCardsAnimated ? '' : 'card-deal';
            cardElement.className = `card ${card.isRed() ? 'red' : 'black'} ${animationClass}`;
            cardElement.innerHTML = `<div>${card.getDisplayValue()}${card.getSuitSymbol()}</div>`;
            container.appendChild(cardElement);
        }
    }

    showPlayerCardsBack(container) {
        container.innerHTML = `
            <div class="card back"></div>
            <div class="card back"></div>
        `;
    }

    updateBlindIndicators() {
        for (let i = 0; i < 5; i++) {
            const playerElement = document.getElementById(`player-${i}`);
            const indicator = playerElement.querySelector('.blind-indicator');
            if (!indicator) continue;
            
            indicator.className = 'blind-indicator';
            indicator.textContent = '';
            
            if (i === (this.dealerPosition + 1) % 5) {
                indicator.classList.add('small-blind');
                indicator.textContent = 'S';
            } else if (i === (this.dealerPosition + 2) % 5) {
                indicator.classList.add('big-blind');
                indicator.textContent = 'B';
            }
        }
    }

    logMessage(message) {
        const logContent = document.getElementById('log-content');
        if (!logContent) return;
        
        const logEntry = document.createElement('div');
        logEntry.className = 'log-entry';
        logEntry.innerHTML = this.formatLogMessage(message);
        logContent.appendChild(logEntry);
        logContent.scrollTop = logContent.scrollHeight;
        
        console.log(message);
    }

    formatLogMessage(message) {
        if (message.includes('弃牌')) {
            const name = message.split(' ')[0];
            return `<span class="log-player">${name}</span> <span class="log-action">弃牌</span>`;
        }
        if (message.includes('跟注')) {
            const parts = message.split(' ');
            const name = parts[0];
            const amount = parts[parts.length - 1];
            return `<span class="log-player">${name}</span> <span class="log-action">跟注</span> <span class="log-amount">${amount}</span>`;
        }
        if (message.includes('加注')) {
            const parts = message.split(' ');
            const name = parts[0];
            const amount = parts[parts.length - 1];
            return `<span class="log-player">${name}</span> <span class="log-action">加注到</span> <span class="log-amount">${amount}</span>`;
        }
        if (message.includes('过牌')) {
            const name = message.split(' ')[0];
            return `<span class="log-player">${name}</span> <span class="log-action">过牌</span>`;
        }
        if (message.includes('赢得')) {
            const parts = message.split(' ');
            const name = parts[0];
            const amount = parts[1];
            return `<span class="log-player">${name}</span> <span class="log-action">赢得</span> <span class="log-amount">${amount}</span>`;
        }
        if (message.includes('下小盲注') || message.includes('下大盲注')) {
            const parts = message.split(' ');
            const name = parts[0];
            const action = parts[1];
            const amount = parts[2];
            return `<span class="log-player">${name}</span> <span class="log-action">${action}</span> <span class="log-amount">${amount}</span>`;
        }
        return message;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.game = new TexasHoldemGame();
});
