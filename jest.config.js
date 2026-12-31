const { jestConfig } = require("@salesforce/sfdx-lwc-jest/config");

module.exports = {
  ...jestConfig,
  moduleNameMapper: {
    "^lightning/modal$": "<rootDir>/force-app/test/jest-mocks/lightningModal.js"
  },
  modulePathIgnorePatterns: ["<rootDir>/.localdevserver"],
  setupFilesAfterEnv: ["<rootDir>/force-app/test/jest-mocks/jest.setup.js"]
};
