import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import config from './config/env.js';
import { sendSuccess } from './utils/response.js';
import { errorHandler } from './middlewares/error.middleware.js';
import { notFoundHandler } from './middlewares/notFound.middleware.js';

import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import categoryRoutes from './routes/category.routes.js';
import productRoutes from './routes/product.routes.js';
import reviewRoutes from './routes/review.routes.js';

const app: Express = express();

// Security Middlewares
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// Public CORS middleware — Allows any domain to consume this API (like JSONPlaceholder)
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, cURL, Postman)
      if (!origin) return callback(null, true);

      // If CLIENT_URL is '*' or not restricted, allow all requesting origins dynamically
      if (config.clientUrl === '*' || !config.clientUrl) {
        return callback(null, true);
      }

      // Support comma-separated origins in CLIENT_URL (e.g., "http://localhost:3000,http://localhost:3001")
      const allowedOrigins = config.clientUrl.split(',').map((url) => url.trim());
      if (allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      // Default fallback: allow requesting origin for public API usability
      return callback(null, true);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
    optionsSuccessStatus: 200,
  })
);

import { getOpenApiSpec } from './utils/openapiSpec.js';

// Body Parsing Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check Endpoint
app.get(['/api/health', '/api/v1/health'], (_req: Request, res: Response) => {
  return sendSuccess(res, 200, 'API is running', {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv,
  });
});

// OpenAPI Spec Endpoint (for Postman / Swagger import)
app.get(['/api/openapi.json', '/api/v1/openapi.json', '/api/docs/openapi.json'], (req: Request, res: Response) => {
  const protocol = req.protocol;
  const host = req.get('host');
  const baseUrl = `${protocol}://${host}`;
  res.setHeader('Content-Type', 'application/json');
  return res.status(200).json(getOpenApiSpec(baseUrl));
});

// Root Endpoint
app.get('/', (_req: Request, res: Response) => {
  return sendSuccess(res, 200, 'Production REST API Server is running (JSONPlaceholder-style public API)');
});

// Centralized API Routes Mounting (Support both /api and /api/v1)
const routes = [
  { path: '/auth', route: authRoutes },
  { path: '/users', route: userRoutes },
  { path: '/categories', route: categoryRoutes },
  { path: '/products', route: productRoutes },
  { path: '/reviews', route: reviewRoutes },
];

routes.forEach(({ path, route }) => {
  app.use(`/api${path}`, route);
  app.use(`/api/v1${path}`, route);
});

// 404 Handler
app.use(notFoundHandler);

// Global Error Handler
app.use(errorHandler);

export default app;
