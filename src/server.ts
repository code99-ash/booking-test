import dotenv from 'dotenv';
import express from 'express';
import 'reflect-metadata';
import swaggerUi from 'swagger-ui-express';
import sequelize from './config/db';
import routes from './routes';
import swaggerSpec from './swagger';

dotenv.config();

const app = express();

// Middleware
app.use(express.json());

// Routes
app.use('/api/v1', routes);

app.use('/api/v1/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

const PORT = process.env.PORT || 3000;

// DB connection and server start
(async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connected');

    await sequelize.sync(); // for dev; use migrations in production
    console.log('Models synced');

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Unable to start server:', error);
    process.exit(1);
  }
})();

export default app;
