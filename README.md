# Interview Test Project

A Node.js/TypeScript backend application using Express and Sequelize (PostgreSQL) for managing bookings, users, and properties. Includes JWT authentication, input validation, Swagger API documentation, and a comprehensive test suite.

## Features
- **User authentication** with JWT
- **Property and booking management**
- **Availability calculation API** for properties, including:
  - Full availability
  - Gaps between bookings
  - Fully booked periods
  - Back-to-back booking handling
  - Validation of requested date ranges
- **Input validation** with Zod
- **PostgreSQL with Sequelize ORM**
- **API documentation** via Swagger
- **Comprehensive testing** with Jest + Supertest
- **Code quality** enforced by ESLint, Prettier, and Husky pre-commit hooks

## Tech Stack
- Node.js & TypeScript
- Express.js
- Sequelize & PostgreSQL
- Jest + Supertest (testing)
- ESLint, Prettier (linting/formatting)
- Husky (git hooks)

## Getting Started

### Prerequisites
- Node.js **v18+** (recommended)
- npm **v9+** (recommended)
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
   - Copy `.env` from `.env.example` and `.env.test` from `.env.test.example`, then update values as needed:
     ```env
     PORT=3000
     DB_HOST=localhost
     DB_USER=postgres
     DB_PASS=postgres
     DB_NAME=booking_dev
     JWT_SECRET=supersecret
     ```
   - Make sure PostgreSQL is running and the database exists.

## Running the Application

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

## Database Setup
- In development mode, the schema is auto-synced (no manual migrations required).
- For testing, `.env.test` defines a separate test database.

## Scripts
- `npm run dev` — Start dev server with auto-reload
- `npm run build` — Compile TypeScript to `dist/`
- `npm start` — Run compiled server
- `npm test` — Run tests with coverage
- `npm run lint` — Lint code
- `npm run lint:fix` — Auto-fix lint issues
- `npm run format` — Format code with Prettier

## API Documentation
- Swagger UI available at: [http://localhost:3000/api/v1/docs](http://localhost:3000/api/v1/docs)
- Endpoints can be tested directly in the browser.

## Testing
- Tests use Jest and Supertest.
- To run tests:
  ```bash
  npm test
  ```
- Coverage reports are generated in `coverage/`.

## Linting & Formatting
- **Lint code:**
  ```bash
  npm run lint
  ```
- **Auto-fix lint issues:**
  ```bash
  npm run lint:fix
  ```
- **Format code:**
  ```bash
  npm run format
  ```

## Contributing
1. Fork the repository
2. Create your branch:
   ```bash
   git checkout -b feature/your-feature
   ```
3. Commit changes:
   ```bash
   git commit -am 'Add new feature'
   ```
4. Push to the branch:
   ```bash
   git push origin feature/your-feature
   ```
5. Open a pull request

