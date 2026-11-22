// Single switch between demo fixtures and the City's live API.
// The app uses donnees.montreal.ca by default. Set EXPO_PUBLIC_USE_MOCKS=true in .env.local for fixtures.
export const USE_MOCKS = process.env.EXPO_PUBLIC_USE_MOCKS === 'true';
