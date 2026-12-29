// ─────────────────────────────────────────────────────────────
//  ALL EDITABLE SITE CONTENT LIVES HERE.
//  Except products: those are in products.json, edited at /admin.
//  Commit & push, and the live site updates automatically.
// ─────────────────────────────────────────────────────────────

export const site = {
  name: "Aphrodite's Coffee",
  repo: 'DinoPatsalos/Aphrodites-Coffee', // where /admin saves products
  whatsapp: '27686466784', // international format, no + or spaces
  email: 'aphroditescoffee@gmail.com',
  address: '313 Cape Road, Newton Park, 6045',
  instagram: 'https://instagram.com/aphrodites_coffee',
  facebook: 'https://www.facebook.com/aphroditescoffee',
  google: 'https://www.google.com/search?kgmid=/g/11rxxvn7sg&q=Aphrodite%27s+Coffee+Roasters', // Google Business Profile
  description: 'Nelson Mandela Bay, South Africa. 100% Arabica Coffee. Buy any 2kg...Get 5% off!',
};

export const hero = {
  title: 'Exceptional artisanal roasted coffee',
  text: 'Great coffee starts with the roasting process. Based in Gqeberha, Nelson Mandela Bay, South Africa. 100% Arabica Coffee – Buy any 2kg... Get 5% off!',
};

// Shown on every product page.
export const delivery = [
  'Local delivery in Port Elizabeth is free (T&C’s apply). Collection from our roastery by arrangement.',
  'For nationwide delivery across South Africa, we arrange a courier service. Price of goods exclude delivery (enquire).',
];

export const howToOrder = [
  { title: 'Choose your coffee', text: 'Every coffee is sold by the kilogram, as beans or ground. Buy any 2kg and get 5% off.' },
  { title: 'WhatsApp us', text: 'Tap the order button and your message is written for you. There is no online checkout: you deal with us directly.' },
  { title: 'Delivered or collected', text: 'Free local delivery in Port Elizabeth (T&C’s apply), collection by arrangement, or a courier anywhere in South Africa.' },
];

// Addresses on the previous website, forwarded to the matching product.
export const oldProductPaths = {
  'products/new-product': 'tsitsikamma-forest',
  'products/new-product-2': 'sardinia-bay-sunset',
  'products/cmxiv0hx600007mypgwag1oxu': 'namaqualand',
};

export const reviews = [
  { name: 'Rhys B.', text: "Freshly roasted, high-quality coffee beans make all the difference, always a great cup. Additionally, Nick's insights and recommendations are always top notch." },
  { name: 'Willem', text: 'Nick, your Sparta blend is immaculate. Perfect taste for me. 👏' },
  { name: 'Pillip V.', text: "We are so happy with Aphrodite's Coffee and the service is top rate. Best Greek Coffee in South Africa!" },
  { name: 'Leonette', text: 'The Baviaanskloof Blend was lovely and flavourful. The finer grind worked perfectly for my aeropress.' },
  { name: 'Sanet', text: 'Just had a VERY GOOD cup of coffee! (Route 62 blend)' },
  { name: 'Carlo F', text: 'Your ‘Lions Head’ blend is fantastic! I am enjoying my morning espresso!' },
];

export const guides = [
  { image: 'gallery-roast-guide', title: 'Roast guide', alt: 'Coffee roast guide, from light to dark roasts' },
  { image: 'gallery-fresh-coffee', title: 'Beans or ground?', alt: 'Whole beans versus ground coffee: fresh coffee makes better coffee' },
  { image: 'gallery-species', title: 'Varieties and species', alt: 'Guide to coffee bean varieties and species' },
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
