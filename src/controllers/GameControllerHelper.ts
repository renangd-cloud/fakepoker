import { Response } from 'express';
import { t } from '../utils/i18n.js';
import {
  GameNotFoundError,
  DeckNotFoundError,
  PlayerExistsError,
  PlayerNotFoundError,
  PlayerNotInGameError
} from '../errors/CustomErrors.js';

export class GameControllerHelper {
  /**
   * Helper to extract route parameters safely.
   * Resolves Express 5.x TypeScript typing where req.params can contain string | string[] | undefined.
   */
  public static getParam(val: string | string[] | undefined): string {
    if (Array.isArray(val)) {
      return val[0] || '';
    }
    return val || '';
  }

  /**
   * Translates application errors using custom error subclasses.
   */
  public static translateError(error: unknown): string {
    if (error instanceof GameNotFoundError) {
      return t('err_game_not_found', { id: error.gameId });
    }
    if (error instanceof DeckNotFoundError) {
      return t('err_deck_not_found', { id: error.deckId });
    }
    if (error instanceof PlayerExistsError) {
      return t('err_player_exists', { playerId: error.playerId });
    }
    if (error instanceof PlayerNotFoundError) {
      return t('err_player_not_found', { playerId: error.playerId });
    }
    if (error instanceof PlayerNotInGameError) {
      return t('err_player_not_in_game', { gameId: error.gameId, playerId: error.playerId });
    }
    return error instanceof Error ? error.message : t('err_unknown');
  }

  /**
   * Helper for error responses
   */
  public static handleError(res: Response, error: unknown, statusCode = 400): void {
    const message = this.translateError(error);
    res.status(statusCode).json({ error: message });
  }
}
