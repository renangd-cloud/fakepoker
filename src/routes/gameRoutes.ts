import { Router } from 'express';
import { GameController } from '../controllers/GameController.js';

const router = Router();
const controller = new GameController();

// ==========================================
// Game Lifecycle
// ==========================================
router.post('/games', controller.createGame);
router.get('/games', controller.listGames);
router.delete('/games/:gameId', controller.deleteGame);

// ==========================================
// Deck Standalone Creation
// ==========================================
router.post('/decks', controller.createDeck);
router.get('/decks', controller.listDecks);

// ==========================================
// Game Deck (Shoe) Operations
// ==========================================
router.post('/games/:gameId/decks', controller.addDeckToGame);
router.post('/games/:gameId/shuffle', controller.shuffle);
router.get('/games/:gameId/deck/suit-counts', controller.getSuitCounts);
router.get('/games/:gameId/deck/card-counts', controller.getCardCounts);

// ==========================================
// Player Operations
// ==========================================
router.post('/players', controller.createPlayer);
router.get('/players', controller.listPlayers);
router.post('/games/:gameId/players', controller.addPlayer);
router.delete('/games/:gameId/players/:playerId', controller.removePlayer);
router.post('/games/:gameId/players/:playerId/deal', controller.dealCards);
router.get('/games/:gameId/players/:playerId/cards', controller.getPlayerCards);
router.get('/games/:gameId/players', controller.getPlayersSorted);

export default router;
