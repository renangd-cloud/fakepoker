import { Card } from './Card.js';
import { v4 as uuidv4 } from 'uuid';

export class Player {
  public readonly id: string;
  public readonly name: string;
  public gameId: string | null = null;
  private hand: Card[];

  constructor(name: string) {
    this.id = uuidv4();
    this.name = name;
    this.hand = [];
  }

  /**
   * Adds cards to the player's hand.
   */
  public addCards(cards: Card[]): void {
    this.hand.push(...cards);
  }

  /**
   * Clears all cards from the player's hand.
   */
  public clearHand(): void {
    this.hand = [];
  }

  /**
   * Returns a copy of the cards currently in the player's hand.
   */
  public getHand(): Card[] {
    return [...this.hand];
  }

  /**
   * Calculates the total value of all the cards the player holds,
   * using the card face values: Ace = 1, Jack = 11, Queen = 12, King = 13.
   */
  public getHandValue(): number {
    return this.hand.reduce((total, card) => total + card.getNumericValue(), 0);
  }
}
