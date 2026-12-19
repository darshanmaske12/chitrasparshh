import fs from 'node:fs';
import path from 'node:path';
import { PATHS, CONFIG } from './config.js';

export const INQUIRY_STATUSES = ['new', 'contacted', 'quoted', 'booked', 'completed', 'cancelled'];

export const GALLERY_CATEGORIES = {
  wedding: 'Wedding',
  'pre-wedding': 'Pre-Wedding',
  engagement: 'Engagement',
  birthday: 'Birthday',
  events: 'Events',
  portraits: 'Portraits',
  nature: 'Nature',
  'cinematic-videos': 'Cinematic Videos',
};

function createSeedDatabase() {
  const now = new Date().toISOString();
  return {
    settings: {
      brand_name: 'चित्रस्पर्श',
      brand_english: 'Chitrasparsh',
      tagline: 'Capture • Feel • Forever',
      owner_name: 'Ajay Sakhare',
      phone: '8698793720',
      phone_display: '+91 86987 93720',
      whatsapp_number: '918698793720',
      email: 'Ajaysakhare992003@gmail.com',
      notification_email: CONFIG.notificationEmail || 'Ajaysakhare992003@gmail.com',
      send_customer_autoreply: true,
      email_subject_prefix: '[चित्रस्पर्श Booking]',
      studio_address: 'Studio Chitrasparsh, Pune & Across Maharashtra, India',
      working_hours: 'Mon – Sun: 9:30 AM – 8:30 PM (By Appointment)',
      instagram_url: 'https://www.instagram.com/as_photo_click/',
      instagram_handle: '@as_photo_click',
      facebook_url: 'https://facebook.com',
      youtube_url: 'https://youtube.com',
      google_maps_embed_url: 'https://www.google.com/maps?q=Pune,Maharashtra,India&output=embed',
      currency_symbol: '₹',
      pricing_note:
        'Final pricing is customized based on shoot duration, travel, deliverables, and edits. Package prices can be updated live from the Studio Admin Dashboard.',
    },
    packages: [
      {
        id: 'pkg-silver',
        slug: 'silver-package',
        title: 'Silver Package',
        subtitle: 'Intimate celebrations & classic storytelling',
        badge: 'Essential',
        is_popular: false,
        price: null,
        original_price: null,
        price_prefix: 'Starting at',
        price_display: 'Request Custom Quote',
        billing_note: 'Update live anytime from Admin → Packages',
        duration: 'Up to 8 Hours Coverage',
        ideal_for: 'Engagements, intimate weddings, birthdays & solo shoots',
        cta_label: 'Book Silver',
        default_service: 'Wedding Photography',
        sort_order: 1,
        features: [
          '1 Lead Photographer & 1 Assistant',
          '250+ Hand-Retouched High-Resolution Images',
          'Full Raw Event Preview Gallery',
          'Private Password-Protected Cloud Delivery',
          'Dedicated Pre-Shoot Consultation Call',
          'Natural Editorial Color Grading',
        ],
        updated_at: now,
      },
      {
        id: 'pkg-gold',
        slug: 'gold-package',
        title: 'Gold Package',
        subtitle: 'Complete wedding & cinematic film experience',
        badge: 'Most Popular',
        is_popular: true,
        price: null,
        original_price: null,
        price_prefix: 'Starting at',
        price_display: 'Request Custom Quote',
        billing_note: 'Update live anytime from Admin → Packages',
        duration: '2 Days / Full Event Coverage',
        ideal_for: 'Full-day weddings, pre-wedding + ceremony suites',
        cta_label: 'Book Gold',
        default_service: 'Wedding Photography',
        sort_order: 2,
        features: [
          '2 Candid & Traditional Photographers',
          '1 Cinematic 4K Videographer',
          '500+ Fine-Art Retouched Photographs',
          '4–5 Minute Signature Cinematic Highlight Film',
          '1 Luxury Lay-Flat Printed Photo Album (40 Pages)',
          'Complimentary Pre-Wedding Portrait Mini-Session',
          'Express Social-Ready Teaser Selection (72 Hours)',
        ],
        updated_at: now,
      },
      {
        id: 'pkg-platinum',
        slug: 'platinum-package',
        title: 'Platinum Package',
        subtitle: 'Grand luxury & destination heritage weddings',
        badge: 'Royal Signature',
        is_popular: false,
        price: null,
        original_price: null,
        price_prefix: 'Starting at',
        price_display: 'Request Custom Quote',
        billing_note: 'Update live anytime from Admin → Packages',
        duration: '3+ Days Multi-Event Production',
        ideal_for: 'Multi-day royal & destination wedding celebrations',
        cta_label: 'Book Platinum',
        default_service: 'Wedding Photography',
        sort_order: 3,
        features: [
          'Full Editorial Crew (3 Photographers + 2 Filmmakers)',
          'Licensed Aerial Drone Photo & 4K Film Coverage',
          '800+ Curated Fine-Art Photographs',
          'Teaser Reel + Full-Length Cinematic Wedding Film',
          '2 Heirloom Leather-Bound Albums + Family Parent Copies',
          'Dedicated Destination Pre-Wedding Editorial Shoot',
          'Priority Post-Production & Same-Day Sangeet Preview',
          'Personal Story Director (Ajay Sakhare Lead)',
        ],
        updated_at: now,
      },
    ],
    gallery: [
      {
        id: 'gal-1',
        title: 'Twilight Archway Vows',
        category: 'wedding',
        category_label: 'Wedding',
        caption: 'A quiet breath beneath carved heritage stone before the evening reception.',
        location: 'Pune Heritage Courtyard',
        date: '',
        image: '/images/hero-wedding.jpg',
        full_image: '/images/hero-wedding.jpg',
        featured: true,
        is_video: false,
        video_url: '',
        sort_order: 1,
        created_at: now,
      },
      {
        id: 'gal-2',
        title: 'Lantern-Lit Sacred Pheras',
        category: 'wedding',
        category_label: 'Wedding',
        caption: 'Jasmine garlands, warm dusk glow, and timeless blessings beneath palace arches.',
        location: 'Maharashtra',
        date: '',
        image: '/images/wedding-ceremony.jpg',
        full_image: '/images/wedding-ceremony.jpg',
        featured: true,
        is_video: false,
        video_url: '',
        sort_order: 2,
        created_at: now,
      },
      {
        id: 'gal-3',
        title: 'Sunrise Rampart Walk',
        category: 'pre-wedding',
        category_label: 'Pre-Wedding',
        caption: 'Soft morning haze overlooking still waters during an editorial pre-wedding story.',
        location: 'Lavasa & Fort Ramparts',
        date: '',
        image: '/images/pre-wedding.jpg',
        full_image: '/images/pre-wedding.jpg',
        featured: true,
        is_video: false,
        video_url: '',
        sort_order: 3,
        created_at: now,
      },
      {
        id: 'gal-4',
        title: 'The Quiet Promise',
        category: 'engagement',
        category_label: 'Engagement',
        caption: 'Delicate gold light illuminating the ring exchange surrounded by ivory roses.',
        location: 'Pune',
        date: '',
        image: '/images/engagement.jpg',
        full_image: '/images/engagement.jpg',
        featured: true,
        is_video: false,
        video_url: '',
        sort_order: 4,
        created_at: now,
      },
      {
        id: 'gal-5',
        title: 'Couture in Golden Hour',
        category: 'portraits',
        category_label: 'Portraits',
        caption: 'Bridal couture study framed by carved arches and warm dusk lighting.',
        location: 'Studio Chitrasparsh',
        date: '',
        image: '/images/fashion.jpg',
        full_image: '/images/fashion.jpg',
        featured: true,
        is_video: false,
        video_url: '',
        sort_order: 5,
        created_at: now,
      },
      {
        id: 'gal-6',
        title: 'Heritage Archway Venue',
        category: 'cinematic-videos',
        category_label: 'Cinematic Videos',
        caption: 'Grand sandstone palace framing prepared for cinematic wedding and aerial coverage.',
        location: 'Heritage Palace Grounds',
        date: '',
        image: '/images/drone-aerial.jpg',
        full_image: '/images/drone-aerial.jpg',
        featured: true,
        is_video: true,
        video_url: '',
        sort_order: 6,
        created_at: now,
      },
      {
        id: 'gal-7',
        title: 'Candlelit Milestone Toast',
        category: 'birthday',
        category_label: 'Birthday',
        caption: 'Sparklers, warm rooftop bokeh, and heartfelt laughter for a milestone evening.',
        location: 'Rooftop Lounge, Pune',
        date: '',
        image: '/images/birthday.jpg',
        full_image: '/images/birthday.jpg',
        featured: false,
        is_video: false,
        video_url: '',
        sort_order: 7,
        created_at: now,
      },
      {
        id: 'gal-8',
        title: 'Grand Evening Gala',
        category: 'events',
        category_label: 'Events',
        caption: 'Amber chandelier lighting and refined hospitality documented with grace.',
        location: 'Grand Ballroom',
        date: '',
        image: '/images/event-gala.jpg',
        full_image: '/images/event-gala.jpg',
        featured: false,
        is_video: false,
        video_url: '',
        sort_order: 8,
        created_at: now,
      },
      {
        id: 'gal-9',
        title: 'Graceful Light — Maternity',
        category: 'portraits',
        category_label: 'Portraits',
        caption: 'Sheer ivory linen and gentle backlit silk celebrating motherhood.',
        location: 'Natural Light Studio',
        date: '',
        image: '/images/maternity.jpg',
        full_image: '/images/maternity.jpg',
        featured: false,
        is_video: false,
        video_url: '',
        sort_order: 9,
        created_at: now,
      },
      {
        id: 'gal-10',
        title: 'Evening Gala Character Study',
        category: 'portraits',
        category_label: 'Portraits',
        caption: 'Warm candid editorial portrait bathed in chandelier glow.',
        location: 'Grand Ballroom',
        date: '',
        image: '/images/portrait.jpg',
        full_image: '/images/portrait.jpg',
        featured: false,
        is_video: false,
        video_url: '',
        sort_order: 10,
        created_at: now,
      },
      {
        id: 'gal-11',
        title: 'Misty Fort Horizon',
        category: 'nature',
        category_label: 'Nature',
        caption: 'Golden morning haze drifting softly over historic lakeside hills.',
        location: 'Western Ghats, Maharashtra',
        date: '',
        image: '/images/nature-landscape.jpg',
        full_image: '/images/nature-landscape.jpg',
        featured: false,
        is_video: false,
        video_url: '',
        sort_order: 11,
        created_at: now,
      },
      {
        id: 'gal-12',
        title: 'Behind the Mirrorless Lens',
        category: 'cinematic-videos',
        category_label: 'Cinematic Videos',
        caption: 'Precision manual optics and warm cinema framing inside Studio Chitrasparsh.',
        location: 'Studio Chitrasparsh',
        date: '',
        image: '/images/cinematic-video.jpg',
        full_image: '/images/cinematic-video.jpg',
        featured: false,
        is_video: true,
        video_url: '',
        sort_order: 12,
        created_at: now,
      },
      {
        id: 'gal-13',
        title: 'Quiet First Days',
        category: 'portraits',
        category_label: 'Portraits',
        caption: 'Heirloom newborn study wrapped in natural unbleached ivory linen.',
        location: 'Home Studio Session',
        date: '',
        image: '/images/baby.jpg',
        full_image: '/images/baby.jpg',
        featured: false,
        is_video: false,
        video_url: '',
        sort_order: 13,
        created_at: now,
      },
      {
        id: 'gal-14',
        title: 'Gold Leaf & Candlelight',
        category: 'events',
        category_label: 'Events',
        caption: 'Styled tabletop detail showcasing warm brass candles and artisanal textures.',
        location: 'Rooftop Celebration',
        date: '',
        image: '/images/product.jpg',
        full_image: '/images/product.jpg',
        featured: false,
        is_video: false,
        video_url: '',
        sort_order: 14,
        created_at: now,
      },
    ],
    reviews: [
      {
        id: 'rev-1',
        name: 'Ananya & Rohan Deshmukh',
        event: 'Wedding & Pre-Wedding',
        location: 'Pune',
        rating: 5,
        quote:
          'Ajay and the चित्रस्पर्श team felt like family from our very first coffee meeting. Every emotion from our haldi to our pheras was captured without making us feel posed. Seeing our album still brings tears to our parents’ eyes.',
        date: 'Sample Review',
        image: '/images/wedding-ceremony.jpg',
        featured: true,
        created_at: now,
      },
      {
        id: 'rev-2',
        name: 'Priya & Siddharth Kulkarni',
        event: 'Pre-Wedding Editorial',
        location: 'Lavasa',
        rating: 5,
        quote:
          'We are both camera-shy, yet Ajay made sunrise on the fort ramparts feel effortless and joyful. The color tones are warm, timeless, and completely unlike overly filtered trend edits.',
        date: 'Sample Review',
        image: '/images/pre-wedding.jpg',
        featured: true,
        created_at: now,
      },
      {
        id: 'rev-3',
        name: 'Meera Joshi',
        event: 'Maternity & Newborn',
        location: 'Nagpur',
        rating: 5,
        quote:
          'Calm, patient, and deeply artistic. Our maternity and newborn sessions were conducted with so much warmth and care. Those delicate ivory-toned portraits now grace the heart of our living room.',
        date: 'Sample Review',
        image: '/images/maternity.jpg',
        featured: true,
        created_at: now,
      },
      {
        id: 'rev-4',
        name: 'Vikramaditya Patil',
        event: 'Luxury Gala & Drone Film',
        location: 'Mumbai',
        rating: 5,
        quote:
          'Professionalism from planning to rapid delivery. The twilight gala photography gave our annual celebration a truly magazine-worthy presence.',
        date: 'Sample Review',
        image: '/images/event-gala.jpg',
        featured: false,
        created_at: now,
      },
    ],
    posts: [
      {
        id: 'post-1',
        slug: 'golden-hour-planning-for-indian-weddings',
        title: 'Planning Golden Hour Portraits Around Traditional Wedding Timings',
        category: 'Wedding Planning',
        read_time: '5 min read',
        date: 'Editorial Guide',
        author: 'Ajay Sakhare',
        cover_image: '/images/hero-wedding.jpg',
        excerpt:
          'How carving out just 25 calm minutes before sunset transforms your entire wedding gallery into timeless cinema.',
        content: [
          'Between joyful family greetings, sacred muhurat timings, and bustling makeup touch-ups, wedding timelines often squeeze couple portraits into harsh midday sun or rushed evening corridors.',
          'At चित्रस्पर्श, we build your lighting timeline together weeks before the wedding day. Roughly 45 minutes prior to sunset wraps silk, zari, and carved stone in warm champagne light that needs almost no artificial fill.',
          'Three simple rituals make this effortless: finish bridal dressing 20 minutes early, invite only one close friend or sister to help drape the veil, and let us choose a quiet courtyard or terrace away from soundcheck.',
          'Those unhurried frames are almost always the ones families frame above their mantle—quiet proof of how the day truly felt.',
        ],
        created_at: now,
      },
      {
        id: 'post-2',
        slug: 'what-to-wear-for-timeless-pre-wedding-shoots',
        title: 'Choosing Wardrobe Palettes That Never Age in Pre-Wedding Photographs',
        category: 'Style & Direction',
        read_time: '4 min read',
        date: 'Style Notes',
        author: 'Ajay Sakhare',
        cover_image: '/images/pre-wedding.jpg',
        excerpt:
          'Ivory, muted champagne, deep charcoal, and textured weaves—why restrained tones photograph far richer than fleeting trends.',
        content: [
          'Trends come and go, but a photograph made to live on your wall for forty years deserves a palette that honors emotion and landscape rather than competing with them.',
          'For historic forts and lakeside sunrises, flowing organza sarees, handloom cottons, and structured bandhgalas in ivory, sand, olive, or charcoal catch golden rim light beautifully while keeping every glance as the true focal point.',
          'Avoid oversized logos and clashing neon hues—they pull the eye away from skin tones and cast unintended color reflections onto faces. Soft complementary layers always look refined both in print and on screen.',
        ],
        created_at: now,
      },
      {
        id: 'post-3',
        slug: 'why-natural-light-defines-heirloom-maternity-portraits',
        title: 'The Quiet Art of Natural-Light Maternity & Newborn Storytelling',
        category: 'Family Stories',
        read_time: '4 min read',
        date: 'Studio Journal',
        author: 'Ajay Sakhare',
        cover_image: '/images/maternity.jpg',
        excerpt:
          'Inside our calm, unhurried approach to photographing motherhood and a newborn’s delicate first weeks.',
        content: [
          'New chapters deserve stillness. Instead of crowded backdrops or harsh studio strobes, our maternity and newborn sessions center on soft sheer curtains, organic woven linens, and natural daylight.',
          'We schedule sessions around comfort—never rushing feeding breaks or quiet stretches. That unhurried rhythm allows parents to truly exhale, turning the portrait session itself into a tender memory worth keeping.',
        ],
        created_at: now,
      },
      {
        id: 'post-4',
        slug: 'behind-the-lens-cinematic-wedding-films',
        title: 'Crafting Wedding Films That Sound As Moving As They Look',
        category: 'Cinematography',
        read_time: '6 min read',
        date: 'Film Craft',
        author: 'Ajay Sakhare',
        cover_image: '/images/cinematic-video.jpg',
        excerpt:
          'Why clean vow audio, thoughtful pacing, and restrained color grading separate heirloom cinema from generic reels.',
        content: [
          'Great wedding films rarely rely on rapid transitions. They breathe. They let a grandmother’s laugh ring over quiet footage of morning jasmine being braided, or carry the gentle tremor in a groom’s voice into sweeping twilight drone shots.',
          'By capturing crisp dedicated audio alongside stabilized 4K visuals, we edit stories that feel deeply personal to your family—films that age with the warmth of classic cinema.',
        ],
        created_at: now,
      },
    ],
    inquiries: [],
    contacts: [],
    subscribers: [],
  };
}

let dbCache = null;

function ensureDirs() {
  fs.mkdirSync(PATHS.dataDir, { recursive: true });
  fs.mkdirSync(PATHS.uploadsDir, { recursive: true });
}

export function loadDb() {
  ensureDirs();
  if (dbCache) return dbCache;

  if (!fs.existsSync(PATHS.dbFile)) {
    dbCache = createSeedDatabase();
    saveDb(dbCache);
    return dbCache;
  }

  try {
    const raw = fs.readFileSync(PATHS.dbFile, 'utf8');
    const parsed = JSON.parse(raw);
    const seed = createSeedDatabase();
    dbCache = {
      settings: { ...seed.settings, ...(parsed.settings || {}) },
      packages: Array.isArray(parsed.packages) ? parsed.packages : seed.packages,
      gallery: Array.isArray(parsed.gallery) ? parsed.gallery : seed.gallery,
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : seed.reviews,
      posts: Array.isArray(parsed.posts) ? parsed.posts : seed.posts,
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
      contacts: Array.isArray(parsed.contacts) ? parsed.contacts : [],
      subscribers: Array.isArray(parsed.subscribers) ? parsed.subscribers : [],
    };
    return dbCache;
  } catch (err) {
    console.error('[DB] Failed to parse db.json, preserving backup and reinitializing:', err);
    const backupPath = `${PATHS.dbFile}.corrupt-${Date.now()}`;
    try {
      fs.copyFileSync(PATHS.dbFile, backupPath);
    } catch {
      // Ignore backup errors
    }
    dbCache = createSeedDatabase();
    saveDb(dbCache);
    return dbCache;
  }
}

export function saveDb(nextDb) {
  ensureDirs();
  dbCache = nextDb;
  const tmpFile = `${PATHS.dbFile}.tmp-${process.pid}-${Date.now()}`;
  fs.writeFileSync(tmpFile, JSON.stringify(nextDb, null, 2), 'utf8');
  fs.renameSync(tmpFile, PATHS.dbFile);
}

export function getPublicSettings(db) {
  const s = db.settings;
  return {
    brand_name: s.brand_name,
    brand_english: s.brand_english,
    tagline: s.tagline,
    owner_name: s.owner_name,
    phone: s.phone,
    phone_display: s.phone_display,
    whatsapp_number: s.whatsapp_number,
    email: s.email,
    studio_address: s.studio_address,
    working_hours: s.working_hours,
    instagram_url: s.instagram_url,
    instagram_handle: s.instagram_handle,
    facebook_url: s.facebook_url,
    youtube_url: s.youtube_url,
    google_maps_embed_url: s.google_maps_embed_url,
    currency_symbol: s.currency_symbol,
    pricing_note: s.pricing_note,
  };
}

export function removeUploadedFileIfOwned(imagePath) {
  if (typeof imagePath !== 'string' || !imagePath.startsWith('/uploads/')) return;
  const fileName = path.basename(imagePath);
  const fullPath = path.join(PATHS.uploadsDir, fileName);
  if (fullPath.startsWith(PATHS.uploadsDir) && fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
    } catch {
      // Ignore missing/locked files
    }
  }
}
