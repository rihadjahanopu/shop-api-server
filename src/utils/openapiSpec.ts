export const getOpenApiSpec = (baseUrl: string) => ({
  openapi: '3.0.3',
  info: {
    title: 'Public E-Commerce REST API (JSONPlaceholder-style)',
    version: '1.0.0',
    description: 'Full-fledged REST API with JWT Auth, Products, Categories, Reviews, and Users for developers, students, and apps.',
    contact: {
      name: 'API Support',
      url: baseUrl,
    },
  },
  servers: [
    {
      url: `${baseUrl}/api/v1`,
      description: 'API Version 1',
    },
    {
      url: `${baseUrl}/api`,
      description: 'API Base',
    },
  ],
  paths: {
    '/auth/register': {
      post: {
        summary: 'Register new user account',
        tags: ['Authentication'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password'],
                properties: {
                  name: { type: 'string', example: 'John Doe' },
                  email: { type: 'string', example: 'john@example.com' },
                  password: { type: 'string', example: 'secret123' },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'User registered successfully' },
        },
      },
    },
    '/auth/login': {
      post: {
        summary: 'Authenticate user & receive JWT token',
        tags: ['Authentication'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', example: 'admin@example.com' },
                  password: { type: 'string', example: 'admin123' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Returns token & user profile' },
        },
      },
    },
    '/products': {
      get: {
        summary: 'Get paginated product list with search and filters',
        tags: ['Products'],
        parameters: [
          { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Search term' },
          { name: 'categoryId', in: 'query', schema: { type: 'string' }, description: 'Category ID' },
          { name: 'minPrice', in: 'query', schema: { type: 'number' } },
          { name: 'maxPrice', in: 'query', schema: { type: 'number' } },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
        ],
        responses: {
          '200': { description: 'Product list' },
        },
      },
      post: {
        summary: 'Create product (Admin only)',
        tags: ['Products'],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['title', 'description', 'price', 'stock', 'categoryId'],
                properties: {
                  title: { type: 'string', example: 'Wireless Headphones' },
                  description: { type: 'string', example: 'Active noise cancellation headphones' },
                  price: { type: 'number', example: 129.99 },
                  stock: { type: 'integer', example: 50 },
                  categoryId: { type: 'string' },
                  imageUrl: { type: 'string', example: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e' },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Product created' },
        },
      },
    },
    '/products/{id}': {
      get: {
        summary: 'Get single product by ID',
        tags: ['Products'],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Product details' } },
      },
      patch: {
        summary: 'Update product (Admin only)',
        tags: ['Products'],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Updated product' } },
      },
      delete: {
        summary: 'Delete product (Admin only)',
        tags: ['Products'],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Product deleted' } },
      },
    },
    '/categories': {
      get: {
        summary: 'List all product categories',
        tags: ['Categories'],
        responses: { '200': { description: 'Category list' } },
      },
    },
    '/reviews': {
      get: {
        summary: 'List product reviews',
        tags: ['Reviews'],
        parameters: [{ name: 'productId', in: 'query', schema: { type: 'string' } }],
        responses: { '200': { description: 'Review list' } },
      },
      post: {
        summary: 'Submit a product review (Authenticated)',
        tags: ['Reviews'],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['productId', 'rating', 'comment'],
                properties: {
                  productId: { type: 'string' },
                  rating: { type: 'integer', minimum: 1, maximum: 5, example: 5 },
                  comment: { type: 'string', example: 'Outstanding quality and fast delivery!' },
                },
              },
            },
          },
        },
        responses: { '201': { description: 'Review added' } },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
});
