module.exports = {
  preset: '@react-native/jest-preset',
  collectCoverageFrom: ['src/utils/habitDate.ts', 'src/utils/progress.ts'],
  coverageThreshold: {
    './src/utils/habitDate.ts': {
      statements: 100,
      branches: 100,
      functions: 100,
      lines: 100,
    },
    './src/utils/progress.ts': {
      statements: 100,
      branches: 100,
      functions: 100,
      lines: 100,
    },
  },
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|react-native-.*|nativewind|lucide-react-native)/)',
  ],
  moduleNameMapper: {
    '\\.(css)$': '<rootDir>/jest/styleMock.js',
  },
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  transform: {
    '^.+\\.(js|jsx|mjs|ts|tsx)$': 'babel-jest',
  },
};
