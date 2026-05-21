import dotenv from 'dotenv';
dotenv.config({
  path: process.env.NODE_ENV === 'test' ? '.env.test' : '.env'
});
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import gameRoutes from './routes/gameRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Parse JSON request bodies
app.use(express.json());

// Mount the API routes
const apiPrefix = process.env.API_PREFIX || '/api';
app.use(apiPrefix, gameRoutes);

// Route to serve openapi.yaml
app.get(apiPrefix + '/docs/openapi.yaml', (req, res) => {
  const openapiPath = path.resolve(__dirname, '../openapi.yaml');
  if (fs.existsSync(openapiPath)) {
    res.setHeader('Content-Type', 'text/yaml; charset=utf-8');
    res.sendFile(openapiPath);
  } else {
    res.status(404).json({ error: 'Swagger file not found' });
  }
});

// Route to serve Swagger UI HTML page
app.get(apiPrefix + '/docs', (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Card Deck Game API Documentation</title>
    <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui.css" />
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui-bundle.js" charset="UTF-8"></script>
    <script src="https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui-standalone-preset.js" charset="UTF-8"></script>
    <script>
      window.onload = () => {
        window.ui = SwaggerUIBundle({
          url: '${apiPrefix}/docs/openapi.yaml',
          dom_id: '#swagger-ui',
          presets: [
            SwaggerUIBundle.presets.apis,
            SwaggerUIStandalonePreset
          ],
          layout: "BaseLayout"
        });
      };
    </script>
  </body>
</html>`);
});

// Basic health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK' });
});

export default app;
