export default {
  err_unknown: 'Une erreur inconnue est survenue.',
  err_game_not_found: 'Jeu avec l\'identifiant {id} non trouvé.',
  err_deck_not_found: 'Paquet avec l\'identifiant {id} non trouvé.',
  err_player_exists: 'Le joueur avec l\'identifiant {playerId} existe déjà dans ce jeu.',
  err_player_not_found: 'Le joueur avec l\'identifiant {playerId} n\'existe pas dans ce jeu.',
  err_player_not_in_game: 'Joueur avec l\'identifiant {playerId} non trouvé dans le jeu {gameId}.',
  err_player_required: 'L\'identifiant et le nom du joueur sont requis.',
  err_player_name_required: 'Le nom du joueur est requis.',
  err_player_id_required: 'L\'identifiant du joueur est requis.',
  err_count_positive_int: 'La quantité doit être un entier positif.',
  msg_deck_added: 'Paquet ajouté avec succès au jeu de cartes',
} as const;
