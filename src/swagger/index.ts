import swaggerJsdoc from 'swagger-jsdoc';
import { version } from '../../package.json';
import bookingSchema from './booking-schema.swagger';
import commonSchema from './common-schema.swagger';
import propertySchema from './prop-schema.swagger';
import userSchema from './user-schema.swagger';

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
            ...userSchema,
            ...propertySchema,
            ...bookingSchema,
            ...commonSchema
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
