/*
 * LPO Ranking Dataset
 * Contains product listing pages with product features and LPO scores.
 * PLP 1 is derived from real sampled data; PLPs 2-4 are generated
 * with consistent distributions.
 *
 * Feature groupings into Factors:
 *   Momentum:   clicksDaily, cartsDaily, purchasesDaily, trendingClicks, trendingPurchases, trendingCarts
 *   Conversion:  ctr, conversionRate, ctrBrand
 *   Engagement:  clicks, carts, purchases
 */

// Deterministic PRNG (mulberry32)
function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20240315);
const randRange = (lo, hi) => lo + rand() * (hi - lo);
const randInt = (lo, hi) => Math.floor(randRange(lo, hi + 1));
const pick = (arr) => arr[randInt(0, arr.length - 1)];

// ── PLP 1: Women's Dresses (from real sampled data) ──────────────────────────
const womensDresses = {
  id: 'womens-dresses',
  name: "Women's Dresses",
  slug: '/-c1',
  productCount: 60,
  products: [
    { id: 'WD-001', name: 'Floral Midi Wrap Dress', position: 1, lpoScore: 286.10, features: { clicks: 2063, carts: 3492, purchases: 624, ctr: 0.0788, conversionRate: 0.0241, clicksDaily: 66.55, cartsDaily: 112.65, purchasesDaily: 19.74, trendingClicks: 0.065, trendingPurchases: -0.103, trendingCarts: -0.707, ctrBrand: 0.033 } },
    { id: 'WD-002', name: 'Ribbed Knit Bodycon Dress', position: 2, lpoScore: 239.49, features: { clicks: 1534, carts: 207, purchases: 24, ctr: 0.0797, conversionRate: 0.0013, clicksDaily: 49.48, cartsDaily: 6.68, purchasesDaily: 0.80, trendingClicks: 1.979, trendingPurchases: 0.023, trendingCarts: 0.098, ctrBrand: 0.032 } },
    { id: 'WD-003', name: 'Tiered Maxi Shirt Dress', position: 3, lpoScore: 229.77, features: { clicks: 6138, carts: 371, purchases: 32, ctr: 0.0602, conversionRate: 0.00033, clicksDaily: 198.0, cartsDaily: 11.97, purchasesDaily: 1.03, trendingClicks: 3.107, trendingPurchases: -0.005, trendingCarts: 0.084, ctrBrand: 0.030 } },
    { id: 'WD-004', name: 'Pleated Satin Midi Dress', position: 4, lpoScore: 217.24, features: { clicks: 6887, carts: 1011, purchases: 65, ctr: 0.0509, conversionRate: 0.00048, clicksDaily: 222.16, cartsDaily: 32.61, purchasesDaily: 2.10, trendingClicks: 1.763, trendingPurchases: -0.089, trendingCarts: -0.331, ctrBrand: 0.026 } },
    { id: 'WD-005', name: 'Linen Blend A-Line Dress', position: 5, lpoScore: 211.14, features: { clicks: 908, carts: 28, purchases: 0, ctr: 0.105, conversionRate: 0.0, clicksDaily: 29.29, cartsDaily: 0.90, purchasesDaily: 0.0, trendingClicks: 0.912, trendingPurchases: 0.0, trendingCarts: -0.004, ctrBrand: 0.032 } },
    { id: 'WD-006', name: 'Velvet Evening Gown', position: 6, lpoScore: 208.07, features: { clicks: 11971, carts: 1243, purchases: 117, ctr: 0.0569, conversionRate: 0.00058, clicksDaily: 386.16, cartsDaily: 40.10, purchasesDaily: 3.77, trendingClicks: -2.949, trendingPurchases: 0.029, trendingCarts: -0.317, ctrBrand: 0.029 } },
    { id: 'WD-007', name: 'Ruched Jersey Mini Dress', position: 7, lpoScore: 207.97, features: { clicks: 5652, carts: 224, purchases: 16, ctr: 0.0461, conversionRate: 0.00014, clicksDaily: 182.32, cartsDaily: 7.23, purchasesDaily: 0.62, trendingClicks: 5.707, trendingPurchases: 0.024, trendingCarts: 0.040, ctrBrand: 0.032 } },
    { id: 'WD-008', name: 'Cotton Poplin Shirt Dress', position: 8, lpoScore: 205.49, features: { clicks: 1574, carts: 789, purchases: 197, ctr: 0.0504, conversionRate: 0.0065, clicksDaily: 50.77, cartsDaily: 25.45, purchasesDaily: 6.32, trendingClicks: 0.030, trendingPurchases: 0.028, trendingCarts: -0.145, ctrBrand: 0.027 } },
    { id: 'WD-009', name: 'Smocked Off-Shoulder Dress', position: 9, lpoScore: 203.94, features: { clicks: 12451, carts: 1497, purchases: 125, ctr: 0.0740, conversionRate: 0.00075, clicksDaily: 401.65, cartsDaily: 48.29, purchasesDaily: 4.03, trendingClicks: -1.938, trendingPurchases: -0.020, trendingCarts: 0.252, ctrBrand: 0.077 } },
    { id: 'WD-010', name: 'Checked Tweed Mini Dress', position: 10, lpoScore: 200.25, features: { clicks: 1758, carts: 400, purchases: 43, ctr: 0.0444, conversionRate: 0.0011, clicksDaily: 56.71, cartsDaily: 12.90, purchasesDaily: 1.32, trendingClicks: 1.229, trendingPurchases: 0.001, trendingCarts: 0.064, ctrBrand: 0.031 } },
    { id: 'WD-011', name: 'Draped Asymmetric Dress', position: 11, lpoScore: 199.47, features: { clicks: 5097, carts: 770, purchases: 80, ctr: 0.0366, conversionRate: 0.0006, clicksDaily: 164.42, cartsDaily: 24.84, purchasesDaily: 2.58, trendingClicks: 0.838, trendingPurchases: -0.034, trendingCarts: -0.252, ctrBrand: 0.026 } },
    { id: 'WD-012', name: 'Sequin Cocktail Dress', position: 12, lpoScore: 196.95, features: { clicks: 981, carts: 475, purchases: 54, ctr: 0.0548, conversionRate: 0.0031, clicksDaily: 31.65, cartsDaily: 15.32, purchasesDaily: 1.77, trendingClicks: 0.641, trendingPurchases: 0.009, trendingCarts: -0.039, ctrBrand: 0.035 } },
    { id: 'WD-013', name: 'Denim Button-Front Dress', position: 13, lpoScore: 189.97, features: { clicks: 1898, carts: 883, purchases: 184, ctr: 0.0424, conversionRate: 0.0041, clicksDaily: 61.23, cartsDaily: 28.48, purchasesDaily: 5.61, trendingClicks: 0.099, trendingPurchases: -0.028, trendingCarts: 0.021, ctrBrand: 0.029 } },
    { id: 'WD-014', name: 'Embroidered Boho Maxi', position: 14, lpoScore: 185.83, features: { clicks: 712, carts: 146, purchases: 20, ctr: 0.0606, conversionRate: 0.0015, clicksDaily: 22.97, cartsDaily: 4.71, purchasesDaily: 0.67, trendingClicks: 1.209, trendingPurchases: -0.011, trendingCarts: -0.052, ctrBrand: 0.029 } },
    { id: 'WD-015', name: 'Pinstripe Blazer Dress', position: 15, lpoScore: 185.27, features: { clicks: 1213, carts: 675, purchases: 88, ctr: 0.0377, conversionRate: 0.0028, clicksDaily: 39.13, cartsDaily: 21.77, purchasesDaily: 2.77, trendingClicks: 1.105, trendingPurchases: 0.038, trendingCarts: 0.116, ctrBrand: 0.029 } },
    { id: 'WD-016', name: 'Lace Overlay Midi Dress', position: 16, lpoScore: 184.87, features: { clicks: 687, carts: 302, purchases: 40, ctr: 0.0516, conversionRate: 0.0029, clicksDaily: 22.16, cartsDaily: 9.74, purchasesDaily: 1.19, trendingClicks: 0.590, trendingPurchases: 0.035, trendingCarts: 0.089, ctrBrand: 0.032 } },
    { id: 'WD-017', name: 'Cashmere Sweater Dress', position: 17, lpoScore: 184.52, features: { clicks: 384, carts: 45, purchases: 3, ctr: 0.1495, conversionRate: 0.0012, clicksDaily: 14.77, cartsDaily: 1.50, purchasesDaily: 0.19, trendingClicks: 0.490, trendingPurchases: 0.0, trendingCarts: 0.052, ctrBrand: 0.040 } },
    { id: 'WD-018', name: 'Printed Chiffon Maxi', position: 18, lpoScore: 184.02, features: { clicks: 3974, carts: 396, purchases: 33, ctr: 0.0466, conversionRate: 0.0004, clicksDaily: 128.19, cartsDaily: 12.77, purchasesDaily: 1.06, trendingClicks: -1.130, trendingPurchases: 0.002, trendingCarts: -0.012, ctrBrand: 0.031 } },
    { id: 'WD-019', name: 'Corduroy Pinafore Dress', position: 19, lpoScore: 181.77, features: { clicks: 2115, carts: 407, purchases: 33, ctr: 0.0493, conversionRate: 0.00082, clicksDaily: 68.23, cartsDaily: 13.13, purchasesDaily: 1.07, trendingClicks: -0.777, trendingPurchases: -0.002, trendingCarts: -0.002, ctrBrand: 0.029 } },
    { id: 'WD-020', name: 'Crepe de Chine Slip Dress', position: 20, lpoScore: 181.07, features: { clicks: 639, carts: 144, purchases: 23, ctr: 0.0642, conversionRate: 0.0022, clicksDaily: 20.61, cartsDaily: 4.65, purchasesDaily: 0.71, trendingClicks: 0.183, trendingPurchases: 0.006, trendingCarts: -0.016, ctrBrand: 0.029 } },
  ],
};

// ── Product name templates for generated PLPs ────────────────────────────────
const shoeNames = [
  'CloudStride Pro Runner', 'TrailBlaze GTX Racer', 'VaporElite Marathon', 'FlexFoam Daily Trainer',
  'UltraBounce Speed', 'AirFlow Mesh Runner', 'GroundGrip Trail X', 'NitroLite Tempo',
  'StridePlus Cushion', 'SwiftKnit Racer 2.0', 'ReactFoam Distance', 'TerraFlex All-Terrain',
  'AeroGlide Competition', 'PaceMaker Stability', 'ZoomDrive Sprint', 'EnduroMax Long Run',
  'BreezeLite Everyday', 'PowerArch Support', 'SprintWave Carbon', 'HyperStride Elite',
];

const homeNames = [
  'SmartHub 360 Display', 'ThermoSense Pro Stat', 'ClearView Security Cam', 'AmbientGlow Smart Bulb Kit',
  'VoiceLink Mini Speaker', 'AutoLock Pro Deadbolt', 'AirPure HEPA Monitor', 'StreamDock 4K Dongle',
  'PowerStrip Smart Surge', 'MotionSense Doorbell', 'ClimateZone Vent', 'LightWave Dimmer Panel',
  'SoundBar Home Theater', 'RoboVac Edge Mapper', 'WaterGuard Leak Sensor', 'SmartShade Roller Blind',
  'GardenPulse Sprinkler', 'EnergyTrack Plug', 'PetCam Treat Tosser', 'SleepSync White Noise',
];

const skinNames = [
  'Rosehip Renewal Serum', 'Vitamin C Radiance Cream', 'Hyaluronic Hydra Gel', 'Retinol Night Repair',
  'Green Tea Cleansing Oil', 'Bakuchiol Age-Defy Serum', 'Oat Milk Gentle Cleanser', 'Niacinamide Pore Refiner',
  'Peptide Firming Complex', 'Squalane Moisture Lock', 'AHA/BHA Glow Tonic', 'Calendula Soothing Balm',
  'Turmeric Brightening Mask', 'Ceramide Barrier Cream', 'Jojoba Overnight Oil', 'Probiotic Mist Toner',
  'Aloe Vera Recovery Gel', 'Collagen Boost Eye Cream', 'Charcoal Detox Scrub', 'Shea Butter Body Cream',
];

function generatePLP(id, name, slug, productNames, scoreHigh, scoreLow, seed) {
  const r = mulberry32(seed);
  const rr = (lo, hi) => lo + r() * (hi - lo);
  const count = productNames.length;
  const scoreStep = (scoreHigh - scoreLow) / (count - 1);

  const products = productNames.map((pname, i) => {
    const position = i + 1;
    const baseScore = scoreHigh - i * scoreStep + rr(-3, 3);

    // Generate features with controlled correlations to position
    const posNorm = i / (count - 1); // 0 = top, 1 = bottom
    const noise = () => rr(0.7, 1.3);

    // Higher-ranked products tend to have better features, but with variance
    const clicks = Math.round((2000 + rr(200, 8000) * (1 - posNorm * 0.5)) * noise());
    const carts = Math.round((100 + rr(50, 2000) * (1 - posNorm * 0.4)) * noise());
    const purchases = Math.round((5 + rr(5, 400) * (1 - posNorm * 0.5)) * noise());
    const ctr = Math.max(0.01, (0.04 + rr(0.01, 0.08) * (1 - posNorm * 0.3)) * noise());
    const conversionRate = Math.max(0.00005, (0.001 + rr(0.0005, 0.006) * (1 - posNorm * 0.4)) * noise());
    const clicksDaily = +(clicks / rr(28, 35)).toFixed(2);
    const cartsDaily = +(carts / rr(28, 35)).toFixed(2);
    const purchasesDaily = +(purchases / rr(28, 35)).toFixed(2);
    const trendingClicks = +rr(-1.5, 4.0 * (1 - posNorm * 0.6)).toFixed(4);
    const trendingPurchases = +rr(-0.15, 0.12).toFixed(4);
    const trendingCarts = +rr(-0.5, 0.3).toFixed(4);
    const ctrBrand = +Math.max(0.015, (0.028 + rr(0.005, 0.015) * noise())).toFixed(6);

    return {
      id: `${id.substring(0, 2).toUpperCase()}-${String(position).padStart(3, '0')}`,
      name: pname,
      position,
      lpoScore: +baseScore.toFixed(2),
      features: {
        clicks, carts, purchases,
        ctr: +ctr.toFixed(6),
        conversionRate: +conversionRate.toFixed(8),
        clicksDaily, cartsDaily, purchasesDaily,
        trendingClicks, trendingPurchases, trendingCarts,
        ctrBrand,
      },
    };
  });

  // Re-sort by LPO score desc to ensure consistency
  products.sort((a, b) => b.lpoScore - a.lpoScore);
  products.forEach((p, i) => { p.position = i + 1; });

  return { id, name, slug, productCount: count, products };
}

const mensShoes = generatePLP('mens-shoes', "Men's Running Shoes", '/mens-running-shoes-c2', shoeNames, 274, 142, 98765);
const smartHome = generatePLP('smart-home', 'Smart Home Devices', '/smart-home-c3', homeNames, 262, 128, 54321);
const skincare = generatePLP('skincare', 'Organic Skincare', '/organic-skincare-c4', skinNames, 268, 135, 11223);

export const plps = [womensDresses, mensShoes, smartHome, skincare];

// ── Factor Definitions ───────────────────────────────────────────────────────
export const FACTORS = {
  momentum: {
    key: 'momentum',
    name: 'Momentum',
    description: 'Captures recent velocity and trending signals — how quickly demand is shifting.',
    color: '#E8993E',
    colorMuted: '#B8792F',
    bgClass: 'bg-factor-momentum-bg',
    textClass: 'text-factor-momentum',
    features: [
      { key: 'clicksDaily', label: 'Daily Click Velocity', weight: 0.20, unit: '/day', description: 'Average clicks per day over the trailing window' },
      { key: 'cartsDaily', label: 'Daily Cart Velocity', weight: 0.15, unit: '/day', description: 'Average add-to-carts per day' },
      { key: 'purchasesDaily', label: 'Daily Purchase Velocity', weight: 0.15, unit: '/day', description: 'Average purchases per day' },
      { key: 'trendingClicks', label: 'Click Trend', weight: 0.20, unit: '', description: 'Rate of change in click volume (positive = accelerating)' },
      { key: 'trendingPurchases', label: 'Purchase Trend', weight: 0.15, unit: '', description: 'Rate of change in purchase volume' },
      { key: 'trendingCarts', label: 'Cart Trend', weight: 0.15, unit: '', description: 'Rate of change in cart additions' },
    ],
  },
  conversion: {
    key: 'conversion',
    name: 'Conversion Efficiency',
    description: 'Measures how effectively the product converts attention into action.',
    color: '#10B981',
    colorMuted: '#059669',
    bgClass: 'bg-factor-conversion-bg',
    textClass: 'text-factor-conversion',
    features: [
      { key: 'ctr', label: 'Click-Through Rate', weight: 0.40, unit: '%', description: 'Percentage of impressions that result in a click' },
      { key: 'conversionRate', label: 'Purchase Rate', weight: 0.35, unit: '%', description: 'Percentage of impressions that result in a purchase' },
      { key: 'ctrBrand', label: 'Brand CTR', weight: 0.25, unit: '%', description: 'Click-through rate specific to the product\'s brand' },
    ],
  },
  engagement: {
    key: 'engagement',
    name: 'Engagement',
    description: 'Reflects cumulative customer interaction volume — the overall "pull" of the product.',
    color: '#8B5CF6',
    colorMuted: '#7C3AED',
    bgClass: 'bg-factor-engagement-bg',
    textClass: 'text-factor-engagement',
    features: [
      { key: 'clicks', label: 'Total Clicks', weight: 0.35, unit: '', description: 'Cumulative click count' },
      { key: 'carts', label: 'Total Add-to-Carts', weight: 0.35, unit: '', description: 'Cumulative add-to-cart count' },
      { key: 'purchases', label: 'Total Purchases', weight: 0.30, unit: '', description: 'Cumulative purchases' },
    ],
  },
};

export const FACTOR_KEYS = ['momentum', 'conversion', 'engagement'];
