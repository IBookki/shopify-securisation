# Shopify API - Node.js Backend

API backend for Shopify integration with user authentication, product management, API keys, and webhooks.

## Features

- 🔐 **Authentication System**: JWT-based authentication with token versioning
- 🔑 **API Keys**: Generate and manage API keys for external integrations
- 🛍️ **Product Management**: Create and manage products synced with Shopify
- 📬 **Webhooks**: Automated sales tracking via Shopify webhooks
- 🔒 **Security**: HMAC signature validation, RBAC permissions
- ✅ **Testing**: Unit tests included

## Tech Stack

- **Runtime**: Node.js 20.x
- **Framework**: Express.js
- **Database**: PostgreSQL (Supabase)
- **Authentication**: JWT + API Keys
- **Shopify API**: v2025-10

## Installation

```bash
# Clone repository
git clone <repository-url>
cd Cours-shopify

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Edit .env with your credentials

# Run migrations
node scripts/migrate-api-keys.js

# Start server
npm run dev
```

## Environment Variables

```env
PORT=3000
Database_URL=postgresql://...
JWT_SECRET=your-jwt-secret
SHOPIFY_STORE=your-store-name
SHOPIFY_ACCESS_TOKEN=shpat_...
SHOPIFY_API_VERSION=2025-10
SHOPIFY_WEBHOOK_SECRET=your-webhook-secret
```

## API Endpoints

### Authentication

- `POST /auth/login` - User login
- `POST /auth/register` - User registration

### Products

- `GET /products` - List all products (public)
- `POST /products` - Create product (requires auth)
- `GET /products/my-products` - Get user's products

### API Keys

- `POST /api-keys` - Generate API key (requires JWT)
- `GET /api-keys` - List API keys
- `DELETE /api-keys/:id` - Delete API key

### Webhooks

- `POST /webhooks/shopify-sales` - Shopify order webhook (HMAC validated)

## Authentication

### JWT Authentication

```bash
curl -H "Authorization: Bearer <token>" http://localhost:3000/products
```

### API Key Authentication

```bash
curl -H "x-api-key: sk_live_..." http://localhost:3000/products
```

## Testing

```bash
# Run all tests
npm test

# Run specific test file
npm test test/webhook.service.test.js
```

## Scripts

- `npm run dev` - Start development server
- `npm test` - Run tests
- `node scripts/setup-webhook.js` - Configure Shopify webhook
- `node scripts/migrate-api-keys.js` - Run database migrations

## Project Structure

```
src/
├── config/
│   └── db.js                 # Database connection
├── middlewares/
│   ├── auth.js               # JWT middleware
│   ├── auth-dual.js          # Dual auth (JWT + API Key)
│   └── permissions.js        # RBAC helpers
├── routes/
│   ├── auth.route.js         # Authentication endpoints
│   ├── product.route.js      # Product endpoints
│   ├── apikey.route.js       # API key management
│   └── webhook.route.js      # Webhook endpoint
├── services/
│   ├── auth.service.js       # Auth business logic
│   ├── product.service.js    # Product logic
│   ├── apikey.service.js     # API key logic
│   ├── shopify.service.js    # Shopify API integration
│   └── webhook.service.js    # Webhook processing
├── app.js                    # Express app setup
└── server.js                 # Server entry point

scripts/
├── migrate-api-keys.js       # Database migrations
├── setup-webhook.js          # Webhook configuration
└── delete-webhook.js         # Webhook cleanup

test/
├── permissions.test.js       # Permission tests
├── shopify.service.test.js   # Shopify integration tests
└── webhook.service.test.js   # Webhook tests
```

## License

MIT
