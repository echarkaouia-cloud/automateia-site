/**
 * AutoScout24 selectors are isolated here so they can be updated without
 * touching extraction logic. We deliberately prefer attributes over CSS
 * classes (which churn between deployments).
 */

export const AS24 = {
  consentAccept: [
    'button[data-testid="as24-cmp-accept-all-button"]',
    'button#as24-cmp-popup-accept-all-button',
    'button:has-text("Tout accepter")',
    'button:has-text("Accept all")',
    'button:has-text("Alle akzeptieren")',
  ],
  resultsContainer: 'main',
  // Card markers — keep flexible
  listingCard: [
    'article[data-testid="result-listing-element"]',
    'article[data-testid="list-item"]',
    'article.cldt-summary-full-item',
    'article[data-id]',
  ],
  listingLinkInCard: 'a[href*="/offres/"], a[href*="/angebote/"], a[href*="/lst/"], a[href*="/offer/"]',
  jsonLd: 'script[type="application/ld+json"]',
  nextDataScript: 'script#__NEXT_DATA__',
  pagination: {
    next: 'a[aria-label="Next page"], a[aria-label="Suivant"], a[rel="next"]',
  },
} as const;
