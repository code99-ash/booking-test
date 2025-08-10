# Interview Test Project

A Node.js/TypeScript backend application using Express and Sequelize (PostgreSQL) for managing bookings, users, and properties. Includes JWT authentication, validation, and Swagger API documentation.

## Features
- User authentication (JWT)
- Property and booking management
- Input validation with Zod
- PostgreSQL with Sequelize ORM
- API documentation via Swagger
- Comprehensive testing with Jest
- Linting and formatting with ESLint/Prettier

## Tech Stack
- Node.js, TypeScript
- Express.js
- Sequelize & PostgreSQL
- Jest (testing)
- ESLint, Prettier (code quality)
- Husky (git hooks)

## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- npm (v9+ recommended)
- PostgreSQL (local or remote instance)

### Installation
1. **Clone the repository:**
   ```bash
   git clone <repo-url>
   cd interview-test
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Configure environment variables:**
   - Copy `.env` and `.env.test` if needed, and update values as required:
     ```env
     PORT=3000
     DB_HOST=localhost
     DB_USER=postgres
     DB_PASS=postgres
     DB_NAME=booking_dev
     JWT_SECRET=supersecret
     ```
   - Ensure your PostgreSQL server is running and the database exists.

### Running the Application
- **Development mode (auto-reload):**
  ```bash
  npm run dev
  ```
- **Build TypeScript:**
  ```bash
  npm run build
  ```
- **Start production server:**
  ```bash
  npm start
  ```

### Database Setup
- The database schema is automatically synced on server start in development mode (no manual migrations required).
- For tests, a separate test database is used as per `.env.test`.

### Scripts
- `npm run dev` — Start dev server with auto-reload
- `npm run build` — Compile TypeScript to `dist/`
- `npm start` — Run compiled server
- `npm test` — Run tests with coverage
- `npm run lint` — Lint code
- `npm run lint:fix` — Lint and auto-fix
- `npm run format` — Format code with Prettier

### API Documentation
- Swagger UI is available at: [http://localhost:3000/api/v1/docs](http://localhost:3000/api/v1/docs)
- Explore and test endpoints directly from the browser.

### Testing
- Tests are written with Jest and Supertest.
- To run tests:
  ```bash
  npm test
  ```
- Test coverage reports are generated in the `coverage/` directory.

### Linting & Formatting
- Lint code:
  ```bash
  npm run lint
  ```
- Auto-fix lint issues:
  ```bash
  npm run lint:fix
  ```
- Format code:
  ```bash
  npm run format
  ```

### Contributing
1. Fork the repository
2. Create your feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -am 'Add new feature'`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a pull request

---

**Note:**
- `.env` and `.env.test` are ignored by git. Do not commit sensitive credentials.
- The database is auto-synced; for production, consider using migrations for better control.

---

© 2024 Interview Test Project 