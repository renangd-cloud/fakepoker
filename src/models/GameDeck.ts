import { Card, Suit, CardValue } from './Card.js';
import { Deck } from './Deck.js';

export class GameDeck {
  private cards: Card[];
  private deckCount = 0;

  constructor() {
    this.cards = [];
  }

  /**
   * Adds the cards of a deck to this game deck (shoe).
   * Once added, they cannot be removed.
   */
  public addDeck(deck: Deck): void {
    this.cards.push(...deck.getCards());
    this.deckCount++;
  }

  /**
   * Returns the count of decks added to this game deck.
   */
  public getDeckCount(): number {
    return this.deckCount;
  }

  /**
   * Shuffles the remaining cards in-place using the Fisher-Yates (Knuth) algorithm.
   * This is an unbiased O(N) shuffling algorithm.
   */
  public shuffle(): void {
    for (let i = this.cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = this.cards[i];
      this.cards[i] = this.cards[j];
      this.cards[j] = temp;
    }
  }

  /**
   * Deals up to `count` cards from the top of the shoe (index 0).
   * If there are fewer cards remaining than requested, it returns all remaining cards.
   */
  public deal(count: number): Card[] {
    const dealtCards: Card[] = [];
    const limit = Math.min(count, this.cards.length);
    for (let i = 0; i < limit; i++) {
      const card = this.cards.shift();
      if (card) {
        dealtCards.push(card);
      }
    }
    return dealtCards;
  }

  /**
   * Returns the count of cards remaining in the shoe.
   */
  public getRemainingCount(): number {
    return this.cards.length;
  }

  /**
   * Returns how many cards per suit are left undealt.
   */
  public getUndealtCountBySuit(): Record<Suit, number> {
    const counts: Record<Suit, number> = {
      hearts: 0,
      spades: 0,
      clubs: 0,
      diamonds: 0
    };

    for (const card of this.cards) {
      counts[card.suit]++;
    }

    return counts;
  }

  /**
   * Gets the count of each card (suit and value) remaining in the game deck,
   * sorted by suit (hearts, spades, clubs, diamonds) and face value from high to low
   * (King, Queen, Jack, 10...2, Ace).
   * Only returns cards that have at least one copy remaining (count > 0).
   */
  public getUndealtCountByCard(): { suit: Suit; value: CardValue; count: number }[] {
    const suits: Suit[] = ['hearts', 'spades', 'clubs', 'diamonds'];
    const values: CardValue[] = [
      'King', 'Queen', 'Jack', '10', '9', '8', '7', '6', '5', '4', '3', '2', 'Ace'
    ];

    const result: { suit: Suit; value: CardValue; count: number }[] = [];

    for (const suit of suits) {
      for (const value of values) {
        const count = this.cards.filter(c => c.suit === suit && c.value === value).length;
        if (count > 0) {
          result.push({ suit, value, count });
        }
      }
    }

    return result;
  }
}
