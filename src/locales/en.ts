export default {
  err_unknown: 'An unknown error occurred.',
  err_game_not_found: 'Game with ID {id} not found.',
  err_deck_not_found: 'Deck with ID {id} not found.',
  err_player_exists: 'Player with ID {playerId} already exists in this game.',
  err_player_not_found: 'Player with ID {playerId} does not exist in this game.',
  err_player_not_in_game: 'Player with ID {playerId} not found in game {gameId}.',
  err_player_required: 'Player ID and name are required.',
  err_player_name_required: 'Player name is required.',
  err_player_id_required: 'Player ID is required.',
  err_count_positive_int: 'Count must be a positive integer.',
  msg_deck_added: 'Deck added successfully to game deck',
} as const;
