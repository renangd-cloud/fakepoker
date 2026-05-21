export class GameNotFoundError extends Error {
  constructor(public readonly gameId: string) {
    super(`Game with ID ${gameId} not found.`);
    this.name = 'GameNotFoundError';
  }
}

export class DeckNotFoundError extends Error {
  constructor(public readonly deckId: string) {
    super(`Deck with ID ${deckId} not found.`);
    this.name = 'DeckNotFoundError';
  }
}

export class PlayerExistsError extends Error {
  constructor(public readonly playerId: string) {
    super(`Player with ID ${playerId} already exists in this game.`);
    this.name = 'PlayerExistsError';
  }
}

export class PlayerNotFoundError extends Error {
  constructor(public readonly playerId: string) {
    super(`Player with ID ${playerId} does not exist in this game.`);
    this.name = 'PlayerNotFoundError';
  }
}

export class PlayerNotInGameError extends Error {
  constructor(public readonly gameId: string, public readonly playerId: string) {
    super(`Player with ID ${playerId} not found in game ${gameId}.`);
    this.name = 'PlayerNotInGameError';
  }
}
