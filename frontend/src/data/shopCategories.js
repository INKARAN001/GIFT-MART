/** Category photos and copy. Names and slugs must match the Category documents in the database. */
export const CATEGORY_FALLBACK = [
  { name: 'Bouquet', slug: 'bouquets', image: '/photos/home/hero-bouquet.webp', text: 'Earrings, chocolates and ribbon roses, wrapped like flowers.' },
  { name: 'Frames', slug: 'frames', image: '/photos/home/hero-frame.webp', text: 'Photo jigsaws, song frames and frames that light up.' },
  { name: 'Gift Box', slug: 'gift-boxes', image: '/photos/home/hero-giftbox.webp', text: 'Boxes and baskets, packed and tied before they leave us.' },
  { name: 'Flash Cards', slug: 'flash-cards', image: '/photos/home/hero-card.webp', text: 'Wallet-size cards with your photo, song or message.' },
];

export function categoryDetails(slug) {
  return CATEGORY_FALLBACK.find((c) => c.slug === (slug || '').toLowerCase()) || null;
}
