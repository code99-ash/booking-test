import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.test.ts'],
  setupFilesAfterEnv: ['./__tests__/setup.ts'],
  globalTeardown: './__tests__/teardown.ts',
  transform: {
    '^.+\\.tsx?$': [
      'ts-jest',
      {
        tsconfig: 'tsconfig.json',
        // Add these to fix deprecation warning
        isolatedModules: true,  // Faster compilation
        diagnostics: false      // Disable type checking in tests
      }
    ],
  },
  moduleFileExtensions: ['ts', 'js', 'json'],
  collectCoverage: true,
  coverageDirectory: 'coverage',
  collectCoverageFrom: [
    'src/**/*.{ts,js}',
    '!src/**/*.d.ts',
    '!src/index.ts',
    '!src/server.ts'
  ],
  testTimeout: 10000,  // Increase timeout for database tests
  verbose: true,
  forceExit: true,     // Force Jest to exit after tests
  detectOpenHandles: true  // Detect async operations that weren't stopped
};

export default config;