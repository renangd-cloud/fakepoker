import { Game } from '../models/Game.js';
import { Deck } from '../models/Deck.js';
import { Player } from '../models/Player.js';
import { Card } from '../models/Card.js';
import { GameNotFoundError, DeckNotFoundError, PlayerNotInGameError, PlayerNotFoundError, PlayerExistsError } from '../errors/CustomErrors.js';

export class GameService {
  private static instance: GameService;
  private games: Map<string, Game>;
  private decks: Map<string, Deck>;
  private players: Map<string, Player>;

  private constructor() {
    this.games = new Map<string, Game>();
    this.decks = new Map<string, Deck>();
    this.players = new Map<string, Player>();
  }

  /**
   * Singleton pattern to ensure a single instance across the application.
   */
  public static getInstance(): GameService {
    if (!GameService.instance) {
      GameService.instance = new GameService();
    }
    return GameService.instance;
  }

  /**
   * Resets the entire in-memory store. Useful for testing.
   */
  public reset(): void {
    this.games.clear();
    this.decks.clear();
    this.players.clear();
  }

  // ==========================================
  // Game Management
  // ==========================================

  public createGame(): Game {
    const game = new Game();
    this.games.set(game.id, game);
    return game;
  }

  public getGames(): Game[] {
    return Array.from(this.games.values());
  }

  public deleteGame(gameId: string): boolean {
    if (!this.games.has(gameId)) {
      throw new GameNotFoundError(gameId);
    }
    // Delete all decks associated with this game
    for (const [deckId, deck] of this.decks.entries()) {
      if (deck.gameId === gameId) {
        this.decks.delete(deckId);
      }
    }
    // Unlink players associated with this game
    for (const player of this.players.values()) {
      if (player.gameId === gameId) {
        player.gameId = null;
        player.clearHand();
      }
    }
    return this.games.delete(gameId);
  }

  public getGame(gameId: string): Game {
    const game = this.games.get(gameId);
    if (!game) {
      throw new GameNotFoundError(gameId);
    }
    return game;
  }

  // ==========================================
  // Deck Management
  // ==========================================

  public createDeck(): Deck {
    const deck = new Deck();
    this.decks.set(deck.id, deck);
    return deck;
  }

  public getDeck(deckId: string): Deck {
    const deck = this.decks.get(deckId);
    if (!deck) {
      throw new DeckNotFoundError(deckId);
    }
    return deck;
  }

  public getDecks(): Deck[] {
    return Array.from(this.decks.values());
  }

  /**
   * Adds a deck to a game's shoe.
   * If a deckId is provided, it retrieves it from the standalone deck pool.
   * Otherwise, it creates a new deck on the fly.
   */
  public addDeckToGame(gameId: string, deckId?: string): { totalCards: number } {
    const game = this.getGame(gameId);
    let deck: Deck;

    if (deckId) {
      deck = this.getDeck(deckId);
      if (deck.gameId) {
        throw new DeckNotFoundError(deckId);
      }
      deck.gameId = gameId;
    } else {
      deck = new Deck();
      deck.gameId = gameId;
      this.decks.set(deck.id, deck);
    }

    game.gameDeck.addDeck(deck);
    return { totalCards: game.gameDeck.getRemainingCount() };
  }

  // ==========================================
  // Player Management
  // ==========================================

  public createPlayer(name: string): Player {
    const player = new Player(name);
    this.players.set(player.id, player);
    return player;
  }

  public getPlayers(): Player[] {
    return Array.from(this.players.values());
  }

  public getPlayer(playerId: string): Player {
    const player = this.players.get(playerId);
    if (!player) {
      throw new PlayerNotFoundError(playerId);
    }
    return player;
  }

  public addPlayerToGame(gameId: string, playerId: string): Player {
    const game = this.getGame(gameId);
    const player = this.getPlayer(playerId);
    if (player.gameId) {
      throw new PlayerExistsError(playerId);
    }
    game.addPlayer(player);
    player.gameId = gameId;
    return player;
  }

  public removePlayerFromGame(gameId: string, playerId: string): void {
    const game = this.getGame(gameId);
    game.removePlayer(playerId);

    const player = this.players.get(playerId);
    if (player) {
      player.gameId = null;
      player.clearHand();
    }
  }

  public getPlayerCards(gameId: string, playerId: string): Card[] {
    const game = this.getGame(gameId);
    const player = game.getPlayer(playerId);
    if (!player) {
      throw new PlayerNotInGameError(gameId, playerId);
    }
    return player.getHand();
  }

  public getPlayersSorted(gameId: string) {
    const game = this.getGame(gameId);
    return game.getPlayersSortedByValue();
  }

  // ==========================================
  // Game Actions & Deck Inquiries
  // ==========================================

  public shuffleGameDeck(gameId: string): void {
    const game = this.getGame(gameId);
    game.gameDeck.shuffle();
  }

  public dealCards(gameId: string, playerId: string, count: number): Card[] {
    const game = this.getGame(gameId);
    return game.dealToPlayer(playerId, count);
  }

  public getRemainingSuitCounts(gameId: string) {
    const game = this.getGame(gameId);
    return game.gameDeck.getUndealtCountBySuit();
  }

  public getRemainingCardCounts(gameId: string) {
    const game = this.getGame(gameId);
    return game.gameDeck.getUndealtCountByCard();
  }
}
