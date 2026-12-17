module.exports = {
  testEnvironment: "jsdom",
  roots: ["<rootDir>/src"],
  testMatch: ["**/?(*.)+(test).[jt]s?(x)"],
  setupFilesAfterEnv: ["<rootDir>/src/test/setup.js"],
  transform: { "^.+\\.[jt]sx?$": "babel-jest" },
  moduleNameMapper: {
    "\\.(css|less|scss|sass)$": "<rootDir>/src/test/styleMock.cjs"
  },
  collectCoverageFrom: [
    "src/lib/SkillTracking.js",
    "src/lib/storage.js",
    "src/components/SkillCard.jsx",
    "!src/**/*.test.*"
  ],
  coverageDirectory: "coverage"
};
