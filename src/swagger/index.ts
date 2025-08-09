import swaggerJsdoc from 'swagger-jsdoc';
import { version } from '../../package.json';
import userSwagger from './user-schema.swagger';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Booking API',
      version,
      description: 'API documentation for the Booking API service',
    },
    servers: [
      {
        url: '/api/v1',
      },
    ],
    components: {
        schemas: {
            ...userSwagger
        },
        securitySchemes: {
            bearerAuth: {
              type: 'http',
              scheme: 'bearer',
              bearerFormat: 'JWT',
            },
        },
    }
  },
  apis: ['./src/routes/*.ts'],
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
