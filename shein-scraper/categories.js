// Each entry maps to a SHEIN India listing page.
// gender:     matches Prisma `Gender` enum — 'FEMALE' | 'MALE' | 'UNISEX' | 'KIDS'
// categorySlug: matches Category.slug field (unique). The DB layer will upsert it.

module.exports = [
  // ── WOMEN ────────────────────────────────────────────────────────────────
  { gender: 'FEMALE', categoryName: "Women's Dresses",      categorySlug: 'women-dresses',      subcategory: 'Dresses',     skuCode: 'WD',  url: 'https://www.sheinindia.in/s/dresses-105435'        },
  { gender: 'FEMALE', categoryName: "Women's Tops",         categorySlug: 'women-tops',         subcategory: 'Tops',        skuCode: 'WT',  url: 'https://www.sheinindia.in/s/tops-165585'           },
  { gender: 'FEMALE', categoryName: "Women's T-Shirts",     categorySlug: 'women-tshirts',      subcategory: 'T-Shirts',    skuCode: 'WTS', url: 'https://www.sheinindia.in/s/t-shirts-165586'       },
  { gender: 'FEMALE', categoryName: "Women's Shirts",       categorySlug: 'women-shirts',       subcategory: 'Shirts',      skuCode: 'WS',  url: 'https://www.sheinindia.in/s/shirts-165583'         },
  { gender: 'FEMALE', categoryName: "Women's Jeans",        categorySlug: 'women-jeans',        subcategory: 'Jeans',       skuCode: 'WJ',  url: 'https://www.sheinindia.in/s/jeans-165568'          },
  { gender: 'FEMALE', categoryName: "Women's Shorts",       categorySlug: 'women-shorts',       subcategory: 'Shorts',      skuCode: 'WSH', url: 'https://www.sheinindia.in/s/shorts-165579'         },
  { gender: 'FEMALE', categoryName: "Women's Skirts",       categorySlug: 'women-skirts',       subcategory: 'Skirts',      skuCode: 'WSK', url: 'https://www.sheinindia.in/s/skirts-165580'         },
  { gender: 'FEMALE', categoryName: "Women's Trousers",     categorySlug: 'women-trousers',     subcategory: 'Trousers',    skuCode: 'WTR', url: 'https://www.sheinindia.in/s/trousers-165582'       },
  { gender: 'FEMALE', categoryName: "Women's Co-ord Sets",  categorySlug: 'women-coord-sets',   subcategory: 'Co-ord Sets', skuCode: 'WCS', url: 'https://www.sheinindia.in/s/co-ord-sets-165588'    },
  { gender: 'FEMALE', categoryName: "Women's Hoodies",      categorySlug: 'women-hoodies',      subcategory: 'Hoodies',     skuCode: 'WH',  url: 'https://www.sheinindia.in/s/hoodies-165561'        },
  { gender: 'FEMALE', categoryName: "Women's Jackets",      categorySlug: 'women-jackets',      subcategory: 'Jackets',     skuCode: 'WJK', url: 'https://www.sheinindia.in/s/jackets-165562'        },
  { gender: 'FEMALE', categoryName: "Women's Sweaters",     categorySlug: 'women-sweaters',     subcategory: 'Sweaters',    skuCode: 'WW',  url: 'https://www.sheinindia.in/s/sweaters-165564'       },
  { gender: 'FEMALE', categoryName: "Women's Activewear",   categorySlug: 'women-activewear',   subcategory: 'Activewear',  skuCode: 'WAC', url: 'https://www.sheinindia.in/s/activewear-103236'     },
  { gender: 'FEMALE', categoryName: "Women's Maxi Dresses", categorySlug: 'women-maxi-dresses', subcategory: 'Maxi Dresses',skuCode: 'WMD', url: 'https://www.sheinindia.in/s/maxi-dresses-165595'   },
  { gender: 'FEMALE', categoryName: "Women's Swimwear",     categorySlug: 'women-swimwear',     subcategory: 'Swimwear',    skuCode: 'WSW', url: 'https://www.sheinindia.in/s/swimwear-165566'       },

  // ── MEN ──────────────────────────────────────────────────────────────────
  { gender: 'MALE',   categoryName: "Men's T-Shirts",       categorySlug: 'men-tshirts',        subcategory: 'T-Shirts',    skuCode: 'MTS', url: 'https://www.sheinindia.in/s/tshirts-103304'        },
  { gender: 'MALE',   categoryName: "Men's Shirts",         categorySlug: 'men-shirts',         subcategory: 'Shirts',      skuCode: 'MS',  url: 'https://www.sheinindia.in/s/shirts-103308'         },
  { gender: 'MALE',   categoryName: "Men's Jeans",          categorySlug: 'men-jeans',          subcategory: 'Jeans',       skuCode: 'MJ',  url: 'https://www.sheinindia.in/s/denimjeans-117386'     },
  { gender: 'MALE',   categoryName: "Men's Cargo Pants",    categorySlug: 'men-cargo-pants',    subcategory: 'Cargo Pants', skuCode: 'MCP', url: 'https://www.sheinindia.in/s/cargopants-116768'     },
  { gender: 'MALE',   categoryName: "Men's Trousers",       categorySlug: 'men-trousers',       subcategory: 'Trousers',    skuCode: 'MTR', url: 'https://www.sheinindia.in/s/trouser&pants-117393'  },
  { gender: 'MALE',   categoryName: "Men's Shorts",         categorySlug: 'men-shorts',         subcategory: 'Shorts',      skuCode: 'MSH', url: 'https://www.sheinindia.in/s/shorts-103307'         },
  { gender: 'MALE',   categoryName: "Men's Co-ord Sets",    categorySlug: 'men-coord-sets',     subcategory: 'Co-ord Sets', skuCode: 'MCS', url: 'https://www.sheinindia.in/s/co-ordsets-116747'     },
  { gender: 'MALE',   categoryName: "Men's Hoodies",        categorySlug: 'men-hoodies',        subcategory: 'Hoodies',     skuCode: 'MH',  url: 'https://www.sheinindia.in/s/hoodedsweatshirt-116759'},
  { gender: 'MALE',   categoryName: "Men's Jackets",        categorySlug: 'men-jackets',        subcategory: 'Jackets',     skuCode: 'MJK', url: 'https://www.sheinindia.in/s/jackets-116746'        },
  { gender: 'MALE',   categoryName: "Men's Sweatshirts",    categorySlug: 'men-sweatshirts',    subcategory: 'Sweatshirts', skuCode: 'MSW', url: 'https://www.sheinindia.in/s/sweatshirts-157164'    },
  { gender: 'MALE',   categoryName: "Men's Activewear",     categorySlug: 'men-activewear',     subcategory: 'Activewear',  skuCode: 'MAC', url: 'https://www.sheinindia.in/s/activewear-103388'     },
  { gender: 'MALE',   categoryName: "Men's Tracksuits",     categorySlug: 'men-tracksuits',     subcategory: 'Tracksuits',  skuCode: 'MTK', url: 'https://www.sheinindia.in/s/tracksuits-116743'     },
];
