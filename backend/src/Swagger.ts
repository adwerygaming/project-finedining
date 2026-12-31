import swaggerJsdoc from 'swagger-jsdoc';

export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Finedining API',
      version: '1.0.0',
    },
  },

  apis: ['./routes/*.ts'], // starts on Server.ts
});
