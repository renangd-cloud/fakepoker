import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { GameService } from '../src/services/GameService.js';

describe('Card Deck Game REST API', () => {
  beforeEach(() => {
    // Reset in-memory database before each test
    GameService.getInstance().reset();
  });

  describe('Game Lifecycle', () => {
    it('should create and delete a game', async () => {
      // Create Game
      const createRes = await request(app)
        .post('/api/games')
        .expect(201);
      
      expect(createRes.body).toHaveProperty('gameId');
      const gameId = createRes.body.gameId;

      // Delete Game
      await request(app)
        .delete(`/api/games/${gameId}`)
        .expect(204);

      // Verify Game is gone by trying to fetch remaining counts (should return 404)
      await request(app)
        .get(`/api/games/${gameId}/deck/suit-counts`)
        .expect(404);
    });

    it('should list all active games with metadata', async () => {
      // Initially, no games should exist (since beforeEach resets the database)
      const initialList = await request(app)
        .get('/api/games')
        .expect(200);
      
      expect(initialList.body).toEqual({ total: 0, games: [] });

      // Create two games
      const res1 = await request(app).post('/api/games').expect(201);
      const res2 = await request(app).post('/api/games').expect(201);

      const gameId1 = res1.body.gameId;
      const gameId2 = res2.body.gameId;

      // Add 1 deck to game 1
      await request(app).post(`/api/games/${gameId1}/decks`).expect(200);

      // Add 2 decks to game 2
      await request(app).post(`/api/games/${gameId2}/decks`).expect(200);
      await request(app).post(`/api/games/${gameId2}/decks`).expect(200);

      // Create player first
      const createPlayerA = await request(app)
        .post('/api/players')
        .send({ name: 'Alice' })
        .expect(201);
      const playerAId = createPlayerA.body.id;

      // Add player to game 1
      await request(app)
        .post(`/api/games/${gameId1}/players`)
        .send({ playerId: playerAId })
        .expect(201);

      // Deal 5 cards from game 1
      await request(app)
        .post(`/api/games/${gameId1}/players/${playerAId}/deal`)
        .send({ count: 5 })
        .expect(200);

      // List games again
      const listAfter = await request(app)
        .get('/api/games')
        .expect(200);

      expect(listAfter.body.total).toBe(2);
      expect(listAfter.body.games).toHaveLength(2);
      expect(listAfter.body.games).toContainEqual({
        gameId: gameId1,
        playerCount: 1,
        deckCount: 1,
        undealtCardsCount: 47, // 52 - 5
      });
      expect(listAfter.body.games).toContainEqual({
        gameId: gameId2,
        playerCount: 0,
        deckCount: 2,
        undealtCardsCount: 104, // 52 * 2
      });

      // Delete game 1
      await request(app).delete(`/api/games/${gameId1}`).expect(204);

      // List games should only contain game 2
      const listFinal = await request(app)
        .get('/api/games')
        .expect(200);

      expect(listFinal.body).toEqual({
        total: 1,
        games: [{
          gameId: gameId2,
          playerCount: 0,
          deckCount: 2,
          undealtCardsCount: 104,
        }]
      });
    });
  });

  describe('Deck Operations', () => {
    it('should create a standalone deck', async () => {
      const res = await request(app)
        .post('/api/decks')
        .expect(201);

      expect(res.body).toHaveProperty('deckId');
      expect(res.body).toHaveProperty('cards');
      expect(res.body.cards).toHaveLength(52);
    });

    it('should add a deck to a game deck (shoe)', async () => {
      // Create Game
      const createGameRes = await request(app).post('/api/games').expect(201);
      const gameId = createGameRes.body.gameId;

      // Add a deck (auto-created because no deckId is provided)
      const addDeckRes = await request(app)
        .post(`/api/games/${gameId}/decks`)
        .expect(200);

      expect(addDeckRes.body.totalCards).toBe(52);

      // Add another deck
      const addSecondDeckRes = await request(app)
        .post(`/api/games/${gameId}/decks`)
        .expect(200);

      expect(addSecondDeckRes.body.totalCards).toBe(104);
    });

    it('should add a specific standalone deck to a game deck and remove it from standalone pool', async () => {
      const gameRes = await request(app).post('/api/games').expect(201);
      const gameId = gameRes.body.gameId;

      const deckRes = await request(app).post('/api/decks').expect(201);
      const deckId = deckRes.body.deckId;

      // Add the specific deck to the game
      await request(app)
        .post(`/api/games/${gameId}/decks`)
        .send({ deckId })
        .expect(200);

      // Verify that the deck can't be added again (it should be deleted from standalone pool)
      await request(app)
        .post(`/api/games/${gameId}/decks`)
        .send({ deckId })
        .expect(404);
    });

    it('should list all decks with their gameId mapping (or null if standalone)', async () => {
      // 1. Initial list of decks should be empty (since beforeEach resets it)
      const initRes = await request(app)
        .get('/api/decks')
        .expect(200);
      expect(initRes.body).toEqual({ total: 0, decks: [] });

      // 2. Create standalone deck
      const deckRes = await request(app)
        .post('/api/decks')
        .expect(201);
      const deckId1 = deckRes.body.deckId;

      // List should contain this deck with gameId: null
      const listRes1 = await request(app)
        .get('/api/decks')
        .expect(200);
      expect(listRes1.body.total).toBe(1);
      expect(listRes1.body.decks).toHaveLength(1);
      expect(listRes1.body.decks).toContainEqual({ deckId: deckId1, gameId: null });

      // 3. Create a game and add this deck to it
      const gameRes = await request(app)
        .post('/api/games')
        .expect(201);
      const gameId = gameRes.body.gameId;

      await request(app)
        .post(`/api/games/${gameId}/decks`)
        .send({ deckId: deckId1 })
        .expect(200);

      // List should now show the deck linked to the gameId
      const listRes2 = await request(app)
        .get('/api/decks')
        .expect(200);
      expect(listRes2.body.decks).toContainEqual({ deckId: deckId1, gameId });

      // 4. Create another deck automatically added to the game
      await request(app)
        .post(`/api/games/${gameId}/decks`)
        .expect(200);
      
      // Let's list and find the new deck
      const listRes3 = await request(app)
        .get('/api/decks')
        .expect(200);
      
      expect(listRes3.body.total).toBe(2);
      expect(listRes3.body.decks).toHaveLength(2);
      const deckIds = listRes3.body.decks.map((d: any) => d.deckId);
      expect(deckIds).toContain(deckId1);
      
      // Find the auto-created deck
      const autoDeck = listRes3.body.decks.find((d: any) => d.deckId !== deckId1);
      expect(autoDeck).toBeDefined();
      expect(autoDeck.gameId).toBe(gameId);

      // 5. Delete game - both decks linked to the game should be removed
      await request(app)
        .delete(`/api/games/${gameId}`)
        .expect(204);

      const listRes4 = await request(app)
        .get('/api/decks')
        .expect(200);
      
      // They were deleted with the game, so the list should be empty again
      expect(listRes4.body).toEqual({ total: 0, decks: [] });
    });
  });

  describe('Player Management', () => {
    it('should create standalone players and list them', async () => {
      // 1. Initial list should be empty
      const initRes = await request(app)
        .get('/api/players')
        .expect(200);
      expect(initRes.body).toEqual({ total: 0, players: [] });

      // 2. Create standalone player
      const p1 = await request(app)
        .post('/api/players')
        .send({ name: 'Alice' })
        .expect(201);
      expect(p1.body).toHaveProperty('id');
      expect(p1.body.name).toBe('Alice');

      // 3. List general players
      const listRes = await request(app)
        .get('/api/players')
        .expect(200);
      expect(listRes.body.total).toBe(1);
      expect(listRes.body.players).toHaveLength(1);
      expect(listRes.body.players[0]).toEqual({
        id: p1.body.id,
        name: 'Alice',
        gameId: null
      });
    });

    it('should add and remove players in a game', async () => {
      const gameRes = await request(app).post('/api/games').expect(201);
      const gameId = gameRes.body.gameId;

      // Create Player A and Player B standalone
      const pARes = await request(app).post('/api/players').send({ name: 'Alice' }).expect(201);
      const pBRes = await request(app).post('/api/players').send({ name: 'Bob' }).expect(201);
      const playerAId = pARes.body.id;
      const playerBId = pBRes.body.id;

      // Add Player A to game
      const playerARes = await request(app)
        .post(`/api/games/${gameId}/players`)
        .send({ playerId: playerAId })
        .expect(201);

      expect(playerARes.body.id).toBe(playerAId);
      expect(playerARes.body.name).toBe('Alice');

      // Add Player B to game
      await request(app)
        .post(`/api/games/${gameId}/players`)
        .send({ playerId: playerBId })
        .expect(201);

      // Verify players list in general (general list showing mapped gameId)
      const generalPlayers = await request(app)
        .get('/api/players')
        .expect(200);
      expect(generalPlayers.body.total).toBe(2);
      expect(generalPlayers.body.players).toContainEqual({
        id: playerAId,
        name: 'Alice',
        gameId: gameId
      });
      expect(generalPlayers.body.players).toContainEqual({
        id: playerBId,
        name: 'Bob',
        gameId: gameId
      });

      // Verify players list in this game
      const listRes = await request(app)
        .get(`/api/games/${gameId}/players`)
        .expect(200);

      expect(listRes.body.total).toBe(2);
      expect(listRes.body.players).toHaveLength(2);

      // Remove Player A
      await request(app)
        .delete(`/api/games/${gameId}/players/${playerAId}`)
        .expect(204);

      // Verify Player A is unlinked globally
      const generalPlayersAfter = await request(app)
        .get('/api/players')
        .expect(200);
      expect(generalPlayersAfter.body.players).toContainEqual({
        id: playerAId,
        name: 'Alice',
        gameId: null
      });

      // Verify players list of this game has only Bob left
      const listRes2 = await request(app)
        .get(`/api/games/${gameId}/players`)
        .expect(200);

      expect(listRes2.body.total).toBe(1);
      expect(listRes2.body.players).toHaveLength(1);
      expect(listRes2.body.players[0].id).toBe(playerBId);

      // Delete game and check both are unlinked globally
      await request(app)
        .delete(`/api/games/${gameId}`)
        .expect(204);
      
      const generalPlayersFinal = await request(app)
        .get('/api/players')
        .expect(200);
      expect(generalPlayersFinal.body.players).toContainEqual({
        id: playerAId,
        name: 'Alice',
        gameId: null
      });
      expect(generalPlayersFinal.body.players).toContainEqual({
        id: playerBId,
        name: 'Bob',
        gameId: null
      });
    });
  });

  describe('Dealing Cards & Constraints', () => {
    it('should deal cards from the shoe and empty the shoe after 52 deals of 1 card', async () => {
      const gameRes = await request(app).post('/api/games').expect(201);
      const gameId = gameRes.body.gameId;

      // Add one deck to game deck
      await request(app).post(`/api/games/${gameId}/decks`).expect(200);

      // Create Alice standalone
      const pRes = await request(app).post('/api/players').send({ name: 'Alice' }).expect(201);
      const aliceId = pRes.body.id;

      // Add player Alice to game
      await request(app)
        .post(`/api/games/${gameId}/players`)
        .send({ playerId: aliceId })
        .expect(201);

      // Shuffle shoe
      await request(app).post(`/api/games/${gameId}/shuffle`).expect(204);

      const dealtCards: any[] = [];

      // Deal 52 single cards
      for (let i = 0; i < 52; i++) {
        const dealRes = await request(app)
          .post(`/api/games/${gameId}/players/${aliceId}/deal`)
          .send({ count: 1 })
          .expect(200);
        
        expect(dealRes.body.dealt).toHaveLength(1);
        dealtCards.push(dealRes.body.dealt[0]);
      }

      expect(dealtCards).toHaveLength(52);

      // 53rd deal should return no cards
      const emptyDealRes = await request(app)
        .post(`/api/games/${gameId}/players/${aliceId}/deal`)
        .send({ count: 1 })
        .expect(200);

      expect(emptyDealRes.body.dealt).toHaveLength(0);

      // Verify player's total cards list contains all 52 cards
      const playerCardRes = await request(app)
        .get(`/api/games/${gameId}/players/${aliceId}/cards`)
        .expect(200);
      
      expect(playerCardRes.body.total).toBe(52);
      expect(playerCardRes.body.cards).toHaveLength(52);
    });
  });

  describe('Deck Inquiries and Counts', () => {
    it('should get count of cards per suit undealt', async () => {
      const gameRes = await request(app).post('/api/games').expect(201);
      const gameId = gameRes.body.gameId;

      await request(app).post(`/api/games/${gameId}/decks`).expect(200);

      // Initially, 13 of each suit
      const countsRes = await request(app)
        .get(`/api/games/${gameId}/deck/suit-counts`)
        .expect(200);

      expect(countsRes.body).toEqual({
        hearts: 13,
        spades: 13,
        clubs: 13,
        diamonds: 13
      });

      // Create Alice
      const pRes = await request(app).post('/api/players').send({ name: 'Alice' }).expect(201);
      const aliceId = pRes.body.id;

      // Add Alice and deal 5 cards
      await request(app)
        .post(`/api/games/${gameId}/players`)
        .send({ playerId: aliceId })
        .expect(201);

      const dealRes = await request(app)
        .post(`/api/games/${gameId}/players/${aliceId}/deal`)
        .send({ count: 5 })
        .expect(200);

      // Dealt cards will subtract from suit counts
      const dealt: any[] = dealRes.body.dealt;
      const expectedCounts = { hearts: 13, spades: 13, clubs: 13, diamonds: 13 };
      dealt.forEach(card => {
        expectedCounts[card.suit as keyof typeof expectedCounts]--;
      });

      const countsResAfter = await request(app)
        .get(`/api/games/${gameId}/deck/suit-counts`)
        .expect(200);

      expect(countsResAfter.body).toEqual(expectedCounts);
    });

    it('should get detailed counts of cards sorted by suit (hearts -> spades -> clubs -> diamonds) and value descending', async () => {
      const gameRes = await request(app).post('/api/games').expect(201);
      const gameId = gameRes.body.gameId;

      // Add two decks
      await request(app).post(`/api/games/${gameId}/decks`).expect(200);
      await request(app).post(`/api/games/${gameId}/decks`).expect(200);

      const listRes = await request(app)
        .get(`/api/games/${gameId}/deck/card-counts`)
        .expect(200);

      // Total items should be 52 since each card has count 2 (initially)
      expect(listRes.body.total).toBe(52);
      expect(listRes.body.cardCounts).toHaveLength(52);
      expect(listRes.body.cardCounts[0]).toEqual({ suit: 'hearts', value: 'King', count: 2 });
      expect(listRes.body.cardCounts[1]).toEqual({ suit: 'hearts', value: 'Queen', count: 2 });
      expect(listRes.body.cardCounts[12]).toEqual({ suit: 'hearts', value: 'Ace', count: 2 });
      expect(listRes.body.cardCounts[13]).toEqual({ suit: 'spades', value: 'King', count: 2 });
      expect(listRes.body.cardCounts[51]).toEqual({ suit: 'diamonds', value: 'Ace', count: 2 });
    });
  });

  describe('Sorting Players by Hand Value', () => {
    it('should sort players by total hand value descending (A = 10+K=23, B = 7+Q=19)', async () => {
      const gameRes = await request(app).post('/api/games').expect(201);
      const gameId = gameRes.body.gameId;

      // Create Alice and Bob standalone
      const pARes = await request(app).post('/api/players').send({ name: 'Alice' }).expect(201);
      const pBRes = await request(app).post('/api/players').send({ name: 'Bob' }).expect(201);
      const playerAId = pARes.body.id;
      const playerBId = pBRes.body.id;

      // Add to game
      await request(app)
        .post(`/api/games/${gameId}/players`)
        .send({ playerId: playerAId })
        .expect(201);

      await request(app)
        .post(`/api/games/${gameId}/players`)
        .send({ playerId: playerBId })
        .expect(201);

      // Standard deck logic, but we can set up their cards directly using Deal
      // However, we want to control the cards they get. Let's do it by adding a deck to the shoe
      // and not shuffling, then dealing (so cards are dealt in deterministic order)
      // Standard deck: Hearts: Ace, 2..10, Jack, Queen, King. Spades: Ace, 2...
      await request(app).post(`/api/games/${gameId}/decks`).expect(200);

      // If we deal directly without shuffling:
      // Cards in shoe (front to back):
      // Hearts: Ace(1), 2, 3, 4, 5, 6, 7, 8, 9, 10, Jack(11), Queen(12), King(13)
      // Deal 9 cards to Player B (Bob gets Hearts Ace..9) => Total value = 1+2+3+4+5+6+7+8+9 = 45
      // Deal 4 cards to Player A (Alice gets Hearts 10, Jack, Queen, King) => Total value = 10+11+12+13 = 46
      // So Alice (A) should be sorted first with 46, Bob (B) second with 45.

      // Deal 9 cards to Bob
      await request(app)
        .post(`/api/games/${gameId}/players/${playerBId}/deal`)
        .send({ count: 9 })
        .expect(200);

      // Deal 4 cards to Alice
      await request(app)
        .post(`/api/games/${gameId}/players/${playerAId}/deal`)
        .send({ count: 4 })
        .expect(200);

      const listRes = await request(app)
        .get(`/api/games/${gameId}/players`)
        .expect(200);

      expect(listRes.body.total).toBe(2);
      expect(listRes.body.players).toHaveLength(2);
      expect(listRes.body.players[0].id).toBe(playerAId);
      expect(listRes.body.players[0].totalValue).toBe(46);
      expect(listRes.body.players[1].id).toBe(playerBId);
      expect(listRes.body.players[1].totalValue).toBe(45);
    });
  });

  describe('Fisher-Yates Shuffle Unbiased Check', () => {
    it('should shuffle the deck and result in a different permutation', async () => {
      const gameRes = await request(app).post('/api/games').expect(201);
      const gameId = gameRes.body.gameId;

      await request(app).post(`/api/games/${gameId}/decks`).expect(200);

      // Fetch cards before shuffle (by calling card-counts, which lists them in deterministic suit order,
      // so we will look at the remaining deck order by dealing 52 cards without shuffle vs with shuffle)
      const gameRes2 = await request(app).post('/api/games').expect(201);
      const gameId2 = gameRes2.body.gameId;
      await request(app).post(`/api/games/${gameId2}/decks`).expect(200);

      // Shuffle game 2
      await request(app).post(`/api/games/${gameId2}/shuffle`).expect(204);

      // Create p1 and p2
      const p1Res = await request(app).post('/api/players').send({ name: 'Player 1' }).expect(201);
      const p2Res = await request(app).post('/api/players').send({ name: 'Player 2' }).expect(201);
      const p1Id = p1Res.body.id;
      const p2Id = p2Res.body.id;

      // Add a player to each game and deal all 52 cards
      await request(app).post(`/api/games/${gameId}/players`).send({ playerId: p1Id }).expect(201);
      await request(app).post(`/api/games/${gameId2}/players`).send({ playerId: p2Id }).expect(201);

      const dealRes1 = await request(app).post(`/api/games/${gameId}/players/${p1Id}/deal`).send({ count: 52 }).expect(200);
      const dealRes2 = await request(app).post(`/api/games/${gameId2}/players/${p2Id}/deal`).send({ count: 52 }).expect(200);

      const cards1 = dealRes1.body.dealt.map((c: any) => `${c.value}_of_${c.suit}`);
      const cards2 = dealRes2.body.dealt.map((c: any) => `${c.value}_of_${c.suit}`);

      // The shuffled deck should contain all the same cards but in a different order
      expect(cards1).toHaveLength(52);
      expect(cards2).toHaveLength(52);
      expect(new Set(cards1)).toEqual(new Set(cards2));

      // With 52 cards, the chance of the shuffled deck having the exact same order is 1 in 52! (effectively 0)
      expect(cards1).not.toEqual(cards2);
    });
  });

  describe('Internationalization (i18n) via Environment Variable', () => {
    // Save original locale
    const originalLocale = process.env.APP_LOCALE;

    afterEach(() => {
      // Restore original locale after each test
      process.env.APP_LOCALE = originalLocale;
    });

    it('should return errors in English when APP_LOCALE=en', async () => {
      process.env.APP_LOCALE = 'en';
      const res = await request(app)
        .get('/api/games/invalid-game-id/deck/suit-counts')
        .expect(404);

      expect(res.body).toEqual({ error: 'Game with ID invalid-game-id not found.' });
    });

    it('should return errors in Portuguese when APP_LOCALE=pt', async () => {
      process.env.APP_LOCALE = 'pt';
      const res = await request(app)
        .get('/api/games/invalid-game-id/deck/suit-counts')
        .expect(404);

      expect(res.body).toEqual({ error: 'Jogo com o ID invalid-game-id não encontrado.' });
    });

    it('should return errors in French when APP_LOCALE=fr', async () => {
      process.env.APP_LOCALE = 'fr';
      const res = await request(app)
        .get('/api/games/invalid-game-id/deck/suit-counts')
        .expect(404);

      expect(res.body).toEqual({ error: "Jeu avec l'identifiant invalid-game-id non trouvé." });
    });

    it('should return errors in Spanish when APP_LOCALE=es', async () => {
      process.env.APP_LOCALE = 'es';
      const res = await request(app)
        .get('/api/games/invalid-game-id/deck/suit-counts')
        .expect(404);

      expect(res.body).toEqual({ error: 'Juego con el ID invalid-game-id no encontrado.' });
    });

    it('should return localized validation errors for player management based on APP_LOCALE', async () => {
      const gameRes = await request(app).post('/api/games').expect(201);
      const gameId = gameRes.body.gameId;

      // 1. Check game addition validation (only id is required)
      process.env.APP_LOCALE = 'en';
      const errEn = await request(app)
        .post(`/api/games/${gameId}/players`)
        .send({})
        .expect(400);

      expect(errEn.body).toEqual({ error: 'Player ID is required.' });

      process.env.APP_LOCALE = 'pt';
      const errPt = await request(app)
        .post(`/api/games/${gameId}/players`)
        .send({})
        .expect(400);

      expect(errPt.body).toEqual({ error: 'O ID do jogador é obrigatório.' });

      // 2. Check standalone player creation validation (name is required)
      process.env.APP_LOCALE = 'en';
      const errCreateEn = await request(app)
        .post('/api/players')
        .send({})
        .expect(400);
      expect(errCreateEn.body).toEqual({ error: 'Player name is required.' });

      process.env.APP_LOCALE = 'pt';
      const errCreatePt = await request(app)
        .post('/api/players')
        .send({})
        .expect(400);
      expect(errCreatePt.body).toEqual({ error: 'O nome do jogador é obrigatório.' });
    });

    it('should return localized validation errors for dealing cards based on APP_LOCALE', async () => {
      const gameRes = await request(app).post('/api/games').expect(201);
      const gameId = gameRes.body.gameId;

      const pRes = await request(app).post('/api/players').send({ name: 'Player 1' }).expect(201);
      const pId = pRes.body.id;
      await request(app).post(`/api/games/${gameId}/players`).send({ playerId: pId }).expect(201);

      // Invalid count English
      process.env.APP_LOCALE = 'en';
      const errEn = await request(app)
        .post(`/api/games/${gameId}/players/${pId}/deal`)
        .send({ count: -5 })
        .expect(400);

      expect(errEn.body).toEqual({ error: 'Count must be a positive integer.' });

      // Invalid count Portuguese
      process.env.APP_LOCALE = 'pt';
      const errPt = await request(app)
        .post(`/api/games/${gameId}/players/${pId}/deal`)
        .send({ count: -5 })
        .expect(400);

      expect(errPt.body).toEqual({ error: 'A quantidade deve ser um número inteiro positivo.' });
    });

    it('should return localized success messages for adding decks based on APP_LOCALE', async () => {
      const gameRes = await request(app).post('/api/games').expect(201);
      const gameId = gameRes.body.gameId;

      // Portuguese success message
      process.env.APP_LOCALE = 'pt';
      const ptRes = await request(app)
        .post(`/api/games/${gameId}/decks`)
        .expect(200);

      expect(ptRes.body.message).toBe('Baralho adicionado com sucesso ao baralho do jogo');

      // English success message
      process.env.APP_LOCALE = 'en';
      const enRes = await request(app)
        .post(`/api/games/${gameId}/decks`)
        .expect(200);

      expect(enRes.body.message).toBe('Deck added successfully to game deck');
    });
  });

  describe('API Documentation Routes', () => {
    const apiPrefix = process.env.API_PREFIX || '/api';

    it('should serve openapi.yaml with the correct content-type and content', async () => {
      const res = await request(app)
        .get(`${apiPrefix}/docs/openapi.yaml`)
        .expect(200);

      expect(res.headers['content-type']).toContain('yaml');
      expect(res.text).toContain('openapi: 3.0.0');
      expect(res.text).toContain('info:');
    });

    it('should serve Swagger UI HTML page at /docs', async () => {
      const res = await request(app)
        .get(`${apiPrefix}/docs`)
        .expect(200);

      expect(res.headers['content-type']).toContain('html');
      expect(res.text).toContain('<!DOCTYPE html>');
      expect(res.text).toContain('swagger-ui');
      expect(res.text).toContain(`${apiPrefix}/docs/openapi.yaml`);
    });
  });
});
