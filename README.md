# FakePoker REST API

A Node.js & TypeScript REST API for managing multiplayer playing card deck games, standalone decks, and players, with built-in support for unbiased shuffles, dealing, hand value calculation, and internationalized validation errors.

---

## 📖 API Documentation & OpenAPI Specification

The API is fully documented using the OpenAPI 3.0 specification. You can access the interactive Swagger UI and the raw specification at the following routes:

* **Interactive Swagger UI**: `http://localhost:3000{API_PREFIX}/docs`
  *(e.g., `http://localhost:3000/fakepoker/api/docs` with default local development configuration)*
* **Raw OpenAPI Specification (YAML)**: `http://localhost:3000{API_PREFIX}/docs/openapi.yaml`
  *(e.g., `http://localhost:3000/fakepoker/api/docs/openapi.yaml`)*

> Do note that there is a Postman Collection available at the project's root directory called `FakePokerAPI.postman_collection.json`.
---

## 🚀 Key Features

* **Game Lifecycle Management**: Create and delete active card games dynamically.
* **Deck Management**: Create standalone decks, query list of decks and their associated games, and add them to a game's shoe (supporting multiple decks in one game).
* **Player Management**: Create players, track them globally, add/remove players to/from specific active games, and retrieve lists of players.
* **Card Operations**: Shuffle shoe using the unbiased Fisher-Yates algorithm, deal a custom number of cards to players, and list player hands.
* **Deck Inquiries**: Get suit counts of remaining cards, and detailed lists of remaining cards sorted by suit (Hearts → Spades → Clubs → Diamonds) and value (King to Ace descending).
* **Localization (i18n)**: Fully localized validation error messages based on the configured locale (`en`, `pt`, `fr`, `es`).

---

## 🛠️ Getting Started

### Prerequisites

* Node.js (v18+)
* npm

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables in `.env`:
   ```env
   PORT=3000
   APP_LOCALE=en
   API_PREFIX=/fakepoker/api
   ```

### Running the Application

* Run in development mode (with hot reloading):
  ```bash
  npm run dev
  ```
* Build TypeScript code:
  ```bash
  npm run build
  ```
* Run in production mode:
  ```bash
  npm run build
  npm start
  ```

---

## 🧪 Testing

The API uses **Vitest** for testing. To run the complete suite of integration and unit tests:

```bash
npm test
```
