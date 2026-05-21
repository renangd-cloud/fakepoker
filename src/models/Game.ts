import { v4 as uuidv4 } from 'uuid';
import { GameDeck } from './GameDeck.js';
import { Player } from './Player.js';
import { Card } from './Card.js';
import { PlayerExistsError, PlayerNotFoundError } from '../errors/CustomErrors.js';

export class Game {
  public readonly id: string;
  public readonly gameDeck: GameDeck;
  private readonly players: Map<string, Player>;

  constructor() {
    this.id = uuidv4();
    this.gameDeck = new GameDeck();
    this.players = new Map<string, Player>();
  }

  /**
   * Adds a player to the game.
   * If a player with the same ID already exists, it throws an error.
   */
  public addPlayer(player: Player): void {
    if (this.players.has(player.id)) {
      throw new PlayerExistsError(player.id);
    }
    this.players.set(player.id, player);
  }

  /**
   * Removes a player from the game by ID.
   * Throws an error if the player does not exist.
   */
  public removePlayer(playerId: string): void {
    if (!this.players.has(playerId)) {
      throw new PlayerNotFoundError(playerId);
    }
    this.players.delete(playerId);
  }

  /**
   * Returns a list of all players in the game.
   */
  public getPlayers(): Player[] {
    return Array.from(this.players.values());
  }

  /**
   * Gets a specific player by ID.
   */
  public getPlayer(playerId: string): Player | undefined {
    return this.players.get(playerId);
  }

  /**
   * Deals `count` cards to a specific player from the game deck (shoe).
   * Throws an error if the player does not exist.
   */
  public dealToPlayer(playerId: string, count: number): Card[] {
    const player = this.players.get(playerId);
    if (!player) {
      throw new PlayerNotFoundError(playerId);
    }

    const dealtCards = this.gameDeck.deal(count);
    player.addCards(dealtCards);
    return dealtCards;
  }

  /**
   * Returns players sorted in descending order of their total hand value.
   */
  public getPlayersSortedByValue() {
    return this.getPlayers()
      .map(player => ({
        id: player.id,
        name: player.name,
        totalValue: player.getHandValue(),
        hand: player.getHand()
      }))
      .sort((a, b) => b.totalValue - a.totalValue);
  }
}
