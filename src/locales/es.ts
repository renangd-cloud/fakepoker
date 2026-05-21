export default {
  err_unknown: 'Ocurrió un error desconocido.',
  err_game_not_found: 'Juego con el ID {id} no encontrado.',
  err_deck_not_found: 'Baraja con el ID {id} no encontrada.',
  err_player_exists: 'El jugador con el ID {playerId} ya existe en este juego.',
  err_player_not_found: 'El jugador con el ID {playerId} no existe en este juego.',
  err_player_not_in_game: 'Jugador con el ID {playerId} no encontrado en el juego {gameId}.',
  err_player_required: 'El ID y el nombre del jugador son obligatorios.',
  err_player_name_required: 'El nombre del jugador es obligatorio.',
  err_player_id_required: 'El ID del jugador es obligatorio.',
  err_count_positive_int: 'La cantidad debe ser un número entero positivo.',
  msg_deck_added: 'Baraja añadida con éxito a la baraja del juego',
} as const;
