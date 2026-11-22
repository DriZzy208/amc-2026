// Drawn names of the brands, by brand id. Kept out of brands/*.ts because app.config.ts reads those
// with Node, which cannot require a .png. A brand without one shows its appName as text.
const WORDMARKS: Record<string, { source: number; aspectRatio: number }> = {
  montreal: { source: require('@/assets/images/logo-wordmark.png'), aspectRatio: 1029 / 160 },
};

export function wordmarkFor(brandId: string) {
  return WORDMARKS[brandId];
}
