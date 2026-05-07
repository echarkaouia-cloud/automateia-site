export const LBC = {
  consentAccept: [
    'button#didomi-notice-agree-button',
    'button[aria-label="Accepter"]',
    'button:has-text("Accepter")',
    'button:has-text("J\'accepte")',
  ],
  resultsList: '[data-qa-id="aditem_container"], [data-test-id="aditem"], li[data-qa-id="aditem_container"]',
  cardLink: 'a[href*="/voitures/"], a[href*="/ad/voitures/"]',
  cardTitle: '[data-qa-id="aditem_title"], [data-test-id="ad-title"]',
  cardPrice: '[data-qa-id="aditem_price"], [data-test-id="price"]',
  cardLocation: '[aria-label="Localisation"], [data-qa-id="aditem_location"]',
  cardImage: 'img',
  nextDataScript: 'script#__NEXT_DATA__',
  pagination: {
    next: 'a[aria-label="Page suivante"]',
  },
} as const;
