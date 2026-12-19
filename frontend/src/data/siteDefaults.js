export const SITE_DEFAULTS = {
  brandName: 'चित्रस्पर्श',
  brandEnglish: 'Chitrasparsh',
  tagline: 'Capture • Feel • Forever',
  ownerName: import.meta.env.VITE_OWNER_NAME || 'Ajay Sakhare',
  phone: import.meta.env.VITE_CONTACT_PHONE || '8698793720',
  phoneDisplay: '+91 86987 93720',
  whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER || '918698793720',
  email: import.meta.env.VITE_CONTACT_EMAIL || 'Ajaysakhare992003@gmail.com',
  studioAddress: 'Studio Chitrasparsh, Pune & Across Maharashtra, India',
  workingHours: 'Mon – Sun: 9:30 AM – 8:30 PM (By Appointment)',
  instagramUrl:
    import.meta.env.VITE_INSTAGRAM_URL || 'https://www.instagram.com/as_photo_click/',
  instagramHandle: '@as_photo_click',
  facebookUrl: 'https://facebook.com',
  youtubeUrl: 'https://youtube.com',
  googleMapsEmbedUrl:
    import.meta.env.VITE_GOOGLE_MAPS_EMBED_URL ||
    'https://www.google.com/maps?q=Pune,Maharashtra,India&output=embed',
  currencySymbol: '₹',
  pricingNote:
    'Final pricing is customized based on shoot duration, travel, deliverables, and edits. All package prices are managed directly through the Studio Admin dashboard.',
  siteUrl: import.meta.env.VITE_SITE_URL || 'https://chitrasparsh.com',
};

export const BUDGET_OPTIONS = [
  'Under ₹25,000',
  '₹25,000 – ₹50,000',
  '₹50,000 – ₹1,00,000',
  '₹1,00,000 – ₹2,00,000',
  '₹2,00,000 – ₹3,50,000',
  '₹3,50,000+ (Bespoke / Destination)',
];

export const GALLERY_CATEGORIES = [
  { slug: 'all', label: 'All Works' },
  { slug: 'wedding', label: 'Wedding' },
  { slug: 'pre-wedding', label: 'Pre-Wedding' },
  { slug: 'engagement', label: 'Engagement' },
  { slug: 'birthday', label: 'Birthday' },
  { slug: 'events', label: 'Events' },
  { slug: 'portraits', label: 'Portraits' },
  { slug: 'nature', label: 'Nature' },
  { slug: 'cinematic-videos', label: 'Cinematic Videos' },
];
