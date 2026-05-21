import { Request, Response } from 'express';
import { GameService } from '../services/GameService.js';
import { t } from '../utils/i18n.js';
import { GameControllerHelper } from './GameControllerHelper.js';

export class GameController {
  private gameService: GameService;

  constructor() {
    this.gameService = GameService.getInstance();
  }

  // ==========================================
  // Game Lifecycle
  // ==========================================

  public createGame = (req: Request, res: Response): void => {
    try {
      const game = this.gameService.createGame();
      res.status(201).json({ gameId: game.id });
    } catch (err) {
      GameControllerHelper.handleError(res, err, 500);
    }
  };

  public listGames = (req: Request, res: Response): void => {
    try {
      const games = this.gameService.getGames();
      const mappedGames = games.map(game => ({
        gameId: game.id,
        playerCount: game.getPlayers().length,
        deckCount: game.gameDeck.getDeckCount(),
        undealtCardsCount: game.gameDeck.getRemainingCount()
      }));
      res.status(200).json({
        total: mappedGames.length,
        games: mappedGames
      });
    } catch (err) {
      GameControllerHelper.handleError(res, err, 500);
    }
  };

  public deleteGame = (req: Request, res: Response): void => {
    try {
      const gameId = GameControllerHelper.getParam(req.params.gameId);
      this.gameService.deleteGame(gameId);
      res.status(204).send();
    } catch (err) {
      GameControllerHelper.handleError(res, err, 404);
    }
  };

  // ==========================================
  // Deck Actions
  // ==========================================

  public createDeck = (req: Request, res: Response): void => {
    try {
      const deck = this.gameService.createDeck();
      res.status(201).json({
        deckId: deck.id,
        cards: deck.getCards().map(c => ({ suit: c.suit, value: c.value }))
      });
    } catch (err) {
      GameControllerHelper.handleError(res, err, 500);
    }
  };

  public listDecks = (req: Request, res: Response): void => {
    try {
      const decks = this.gameService.getDecks();
      const mappedDecks = decks.map(deck => ({
        deckId: deck.id,
        gameId: deck.gameId
      }));
      res.status(200).json({
        total: mappedDecks.length,
        decks: mappedDecks
      });
    } catch (err) {
      GameControllerHelper.handleError(res, err, 500);
    }
  };

  public addDeckToGame = (req: Request, res: Response): void => {
    try {
      const gameId = GameControllerHelper.getParam(req.params.gameId);
      const { deckId } = req.body || {};
      const result = this.gameService.addDeckToGame(gameId, deckId);
      res.status(200).json({
        message: t('msg_deck_added'),
        totalCards: result.totalCards
      });
    } catch (err) {
      GameControllerHelper.handleError(res, err, 404);
    }
  };

  // ==========================================
  // Player Actions
  // ==========================================

  public createPlayer = (req: Request, res: Response): void => {
    try {
      const { name } = req.body || {};
      if (!name) {
        res.status(400).json({ error: t('err_player_name_required') });
        return;
      }
      const player = this.gameService.createPlayer(name);
      res.status(201).json({
        id: player.id,
        name: player.name
      });
    } catch (err) {
      GameControllerHelper.handleError(res, err, 400);
    }
  };

  public listPlayers = (req: Request, res: Response): void => {
    try {
      const players = this.gameService.getPlayers();
      const mappedPlayers = players.map(player => ({
        id: player.id,
        name: player.name,
        gameId: player.gameId
      }));
      res.status(200).json({
        total: mappedPlayers.length,
        players: mappedPlayers
      });
    } catch (err) {
      GameControllerHelper.handleError(res, err, 500);
    }
  };

  public addPlayer = (req: Request, res: Response): void => {
    try {
      const gameId = GameControllerHelper.getParam(req.params.gameId);
      const { playerId: playerId } = req.body || {};

      if (!playerId) {
        res.status(400).json({ error: t('err_player_id_required') });
        return;
      }

      const player = this.gameService.addPlayerToGame(gameId, playerId);
      res.status(201).json({
        id: player.id,
        name: player.name,
        hand: player.getHand()
      });
    } catch (err) {
      GameControllerHelper.handleError(res, err, 400);
    }
  };

  public removePlayer = (req: Request, res: Response): void => {
    try {
      const gameId = GameControllerHelper.getParam(req.params.gameId);
      const playerId = GameControllerHelper.getParam(req.params.playerId);
      this.gameService.removePlayerFromGame(gameId, playerId);
      res.status(204).send();
    } catch (err) {
      GameControllerHelper.handleError(res, err, 404);
    }
  };

  public getPlayerCards = (req: Request, res: Response): void => {
    try {
      const gameId = GameControllerHelper.getParam(req.params.gameId);
      const playerId = GameControllerHelper.getParam(req.params.playerId);
      const cards = this.gameService.getPlayerCards(gameId, playerId);
      res.status(200).json({
        total: cards.length,
        cards
      });
    } catch (err) {
      GameControllerHelper.handleError(res, err, 404);
    }
  };

  public getPlayersSorted = (req: Request, res: Response): void => {
    try {
      const gameId = GameControllerHelper.getParam(req.params.gameId);
      const players = this.gameService.getPlayersSorted(gameId);
      res.status(200).json({
        total: players.length,
        players
      });
    } catch (err) {
      GameControllerHelper.handleError(res, err, 404);
    }
  };

  // ==========================================
  // Game Actions & Deck Inquiries
  // ==========================================

  public shuffle = (req: Request, res: Response): void => {
    try {
      const gameId = GameControllerHelper.getParam(req.params.gameId);
      this.gameService.shuffleGameDeck(gameId);
      res.status(204).send();
    } catch (err) {
      GameControllerHelper.handleError(res, err, 404);
    }
  };

  public dealCards = (req: Request, res: Response): void => {
    try {
      const gameId = GameControllerHelper.getParam(req.params.gameId);
      const playerId = GameControllerHelper.getParam(req.params.playerId);
      const { count } = req.body || {};

      const dealCount = typeof count === 'number' ? count : parseInt(count, 10);
      if (isNaN(dealCount) || dealCount <= 0) {
        res.status(400).json({ error: t('err_count_positive_int') });
        return;
      }

      const dealt = this.gameService.dealCards(gameId, playerId, dealCount);
      const playerHand = this.gameService.getPlayerCards(gameId, playerId);

      res.status(200).json({
        dealt,
        hand: playerHand
      });
    } catch (err) {
      GameControllerHelper.handleError(res, err, 400);
    }
  };

  public getSuitCounts = (req: Request, res: Response): void => {
    try {
      const gameId = GameControllerHelper.getParam(req.params.gameId);
      const counts = this.gameService.getRemainingSuitCounts(gameId);
      res.status(200).json(counts);
    } catch (err) {
      GameControllerHelper.handleError(res, err, 404);
    }
  };

  public getCardCounts = (req: Request, res: Response): void => {
    try {
      const gameId = GameControllerHelper.getParam(req.params.gameId);
      const counts = this.gameService.getRemainingCardCounts(gameId);
      res.status(200).json({
        total: counts.length,
        cardCounts: counts
      });
    } catch (err) {
      GameControllerHelper.handleError(res, err, 404);
    }
  };
}
