import { Card, Suit, CardValue } from './Card.js';
import { v4 as uuidv4 } from 'uuid';

export class Deck {
  public readonly id: string;
  public gameId: string | null = null;
  private readonly cards: Card[];

  constructor() {
    this.id = uuidv4();
    this.cards = [];
    
    const suits: Suit[] = ['hearts', 'spades', 'clubs', 'diamonds'];
    const values: CardValue[] = [
      'Ace', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'Jack', 'Queen', 'King'
    ];

    for (const suit of suits) {
      for (const value of values) {
        this.cards.push(new Card(suit, value));
      }
    }
  }

  /**
   * Returns a shallow copy of the deck's cards.
   */
  public getCards(): Card[] {
    return [...this.cards];
  }
}
