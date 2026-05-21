export type Suit = 'hearts' | 'spades' | 'clubs' | 'diamonds';
export type CardValue = 'Ace' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'Jack' | 'Queen' | 'King';

export class Card {
  constructor(
    public readonly suit: Suit,
    public readonly value: CardValue
  ) {}

  /**
   * Returns the numeric value of the card:
   * Ace = 1, Jack = 11, Queen = 12, King = 13, and numeric cards return their face value.
   */
  public getNumericValue(): number {
    switch (this.value) {
      case 'Ace':
        return 1;
      case 'Jack':
        return 11;
      case 'Queen':
        return 12;
      case 'King':
        return 13;
      default:
        return parseInt(this.value, 10);
    }
  }

  public toString(): string {
    return `${this.value} of ${this.suit}`;
  }
}
