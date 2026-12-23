// ─────────────────────────────────────────────────────────────
//  ALL EDITABLE SITE CONTENT LIVES HERE.
//  Change a price, mark something out of stock, add a coffee —
//  then commit & push. The live site updates automatically.
// ─────────────────────────────────────────────────────────────

export const site = {
  name: "Aphrodite's Coffee",
  whatsapp: '27686466784', // international format, no + or spaces
  email: 'aphroditescoffee@gmail.com',
  address: '313 Cape Road, Newton Park, 6045',
  instagram: 'https://instagram.com/aphrodites_coffee',
  facebook: 'https://facebook.com/aphroditescoffee',
  description: 'Nelson Mandela Bay, South Africa. 100% Arabica Coffee. Buy any 2kg...Get 5% off!',
};

export const hero = {
  eyebrow: 'Mastering the craft of coffee roasting',
  title: 'Exceptional artisanal roasted coffee.',
  text: `Great coffee starts with the roasting process. Based in Gqeberha, Nelson Mandela Bay, South Africa. 100% Arabica Coffee – Buy any 2kg... Get 5% off!`,
  caption: 'Espresso crema is the golden-brown foam that comes from great roasting.',
};

const delivery = [
  '🚗Local delivery in Port Elizabeth is free (T&C’s apply). Collection from our roastery by arrangement',
  '🚚For nationwide delivery across South Africa, we arrange a courier service. Price of goods exclude delivery (enquire).',
  '🔸To order, simply WhatsApp us.',
];

// slug    → page address: /products/<slug>/
// image   → static/images/<image>.webp, <image>-thumb.webp and <image>-og.jpg
// oldPath → address on the previous website, forwarded to the new page
export const products = [
  {
    slug: 'sardinia-bay-sunset',
    name: 'Sardinia Bay Sunset -1kg',
    price: 385,
    sku: 'SKU-000007',
    inStock: false,
    image: 'sardinia-bay-sunset',
    oldPath: 'products/new-product-2',
    description: [
      '♨️ROASTING SOON!',
      '🔥Medium-Dark',
      '🔸A smooth and well-rounded blend, bringing together the distinctive character of South America, Central America and East Africa. Enjoy a rich, mellow body complemented by natural sweetness and delicate fruity undertones. Layers of chocolate and caramel are balanced with a gentle citrus brightness. Finishing with a pleasant sweetness and a clean, lingering aftertaste.',
      '🪉 Milk Chocolate · Golden Caramel · Red Berries · Citrus Zest',
      '🔸Suitable for all brew methods',
      '🔸Choice of beans or ground coffee.',
      ...delivery,
    ],
  },
  {
    slug: 'tsitsikamma-forest',
    name: 'Tsitsikamma Forest -1kg',
    price: 385,
    sku: 'SKU-000006',
    inStock: true,
    image: 'tsitsikamma-forest',
    oldPath: 'products/new-product',
    description: [
      '🔥Medium-Dark',
      '🔸A rich and well-rounded blend featuring dark chocolate, hazelnut, honey and raisin notes. A full, smooth body delivers a satisfying mouthfeel, balanced by a gentle fruity brightness. The finish is pleasantly sweet, with lingering hints of chocolate and caramel.',
      '🪉 Dark Chocolate · Hazelnut · Honey · Raisin · Caramel',
      '🔸Suitable for all brew methods',
      '🔸Choice of beans or ground coffee.',
      ...delivery,
    ],
  },
  {
    slug: 'namaqualand',
    name: 'Namaqualand -1kg',
    price: 385,
    sku: 'SKU-000004',
    inStock: true,
    image: 'namaqualand',
    oldPath: 'products/cmxiv0hx600007mypgwag1oxu',
    description: [
      '🔥Medium-Dark',
      '🔸A rich, well-rounded cup with a dark chocolate base and toasted nut undertones. Caramel sweetness unfolds across the palate, complemented by hints of stone fruit. A gentle, lively acidity adds brightness and balance, bringing together the character of Central and South America with East Africa. Medium-bodied with a silky mouthfeel, finishing clean, sweet and pleasantly lingering.',
      '🪉 Dark Chocolate · Toasted Almond · Caramel · Stone Fruit',
      '🔸Versatile with all brew methods',
      '🔸Choice of beans or ground coffee',
      ...delivery,
    ],
  },
];

export const reviews = [
  { name: 'Willem', image: 'review-willem', text: '🔸Nick, your Sparta blend is immaculate. Perfect taste for me. 👏' },
  { name: 'Sanet', image: 'review-sanet', text: '🔸Just had a VERY GOOD cup of coffee! (Route 62 blend)' },
  { name: 'Carlo F', image: 'review-carlo', text: '🔸Your ‘Lions Head’ blend is fantastic! I am enjoying my morning espresso!' },
  { name: 'Leonette.', image: 'review-leonette', text: '🔸The Baviaanskloof Blend was lovely and flavourful. The finer grind worked perfectly for my aeropress.' },
  { name: 'Rhys B.', image: 'review-rhys', text: "🔸Freshly roasted, high-quality coffee beans make all the difference, always a great cup. Additionally, Nick's insights and recommendations are always top notch." },
  { name: 'Pillip V.', image: 'review-pillip', text: "🔸We are so happy with Aphrodite's Coffee and the service is top rate. Best Greek Coffee in South Africa!" },
];

export const gallery = [
  { image: 'gallery-beans', alt: 'Close-up of roasted coffee beans' },
  { image: 'gallery-mug', alt: 'Steaming mug of black coffee with candles and dried orange slices' },
  { image: 'gallery-espresso', alt: 'Two glasses of espresso being poured from an espresso machine' },
  { image: 'gallery-roast-guide', alt: 'Coffee roast guide, from light to dark roasts' },
  { image: 'gallery-fresh-coffee', alt: 'Whole beans versus ground coffee: fresh coffee makes better coffee' },
  { image: 'gallery-species', alt: 'Guide to coffee bean varieties and species' },
];

export const about = {
  heading: "About Aphrodite's Coffee Roastery",
  title: "APHRODITE'S COFFEE ROASTERY",
  tagline: 'COFFEES OF DISTINCTION!',
  paragraphs: [
    'Founded in 2021 by Nick Patsalos, born and bred in the Friendly City of Gqeberha (formerly Port Elizabeth), Aphrodite’s Coffee Roastery is built on a passion for coffee, precision roasting and a strong commitment to producing exceptional artisanal roasted coffee.',
    'What began as a personal pursuit of mastering the craft of coffee roasting has developed into a dedicated roastery supplying freshly roasted coffee beans to a wide range of customers, including businesses, offices, home baristas and anyone who appreciates exceptional coffee.',
    'From the beginning, the philosophy has remained simple – quality above all else. Only 100% Arabica coffee is selected, with every coffee meeting specialty-grade standards of 80+ points on the SCA scale. This ensures that every roast starts with quality coffee capable of delivering outstanding flavour and character.',
    'Great coffee, however, is not only about sourcing; it is equally about the roasting process itself.',
    'Using a small-batch roasting approach, each roast is carefully controlled to bring out the best characteristics of the coffee. Whether delivering smooth chocolate notes, balanced sweetness or a more vibrant and complex flavour profile, every roast receives individual attention. Coffee roasting is treated as both a science and an art, combining technical precision, experience and instinct to achieve consistency and quality in every batch.',
    'Unlike many businesses in the industry, Aphrodite’s Coffee Roastery remains focused purely on wholesale, with a minimum roast order of one kilogram. This allows for a hands-on, personalised approach with clients, ensuring freshly roasted coffee, competitive pricing and reliable service without compromise.',
    'Proud of its local roots, the roastery places great importance on building lasting customer relationships. Fast, dependable delivery, personal attention and a commitment to customer satisfaction remain central to the business.',
    '“Aphrodite’s Coffee Roastery – Coffees of Distinction!” is more than just a slogan; it is a promise reflected in every aspect of the business. From carefully crafted blends to distinctive single-origin coffees, the objective remains the same: to deliver consistently excellent flavour and quality in every roast.',
    'With a continued focus on exploring exceptional coffees from around the world, refining roasting techniques and developing distinctive flavour profiles, Aphrodite’s Coffee Roastery remains committed to raising the standard of freshly roasted coffee.',
    'At its heart, the business is driven by a genuine passion for coffee and an uncompromising pursuit of quality – one carefully roasted batch at a time.',
  ],
};
