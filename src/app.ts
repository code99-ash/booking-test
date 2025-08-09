import express from 'express';
import 'reflect-metadata';
import swaggerUi from 'swagger-ui-express';
import sequelize from './config/db';
import routes from './routes';
import swaggerSpec from './swagger';

const app = express();

// Middleware
app.use(express.json());

// Routes
app.use('/api/v1', routes);

// Swagger
app.use('/api/v1/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

export { app, sequelize };
