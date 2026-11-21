// Single switch between demo fixtures and the City's live API.
// Set EXPO_PUBLIC_USE_MOCKS=false in .env.local to hit donnees.montreal.ca.
export const USE_MOCKS = process.env.EXPO_PUBLIC_USE_MOCKS !== 'false';
