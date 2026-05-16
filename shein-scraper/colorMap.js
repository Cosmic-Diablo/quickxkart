const colorMap = {
  // Neutrals
  'black':          '#000000',
  'white':          '#FFFFFF',
  'off white':      '#FAF9F6',
  'ivory':          '#FFFFF0',
  'cream':          '#FFFDD0',
  'beige':          '#F5F5DC',
  'nude':           '#E3C9A8',
  'khaki':          '#C3B091',
  'grey':           '#808080',
  'gray':           '#808080',
  'light grey':     '#D3D3D3',
  'charcoal':       '#36454F',
  'silver':         '#C0C0C0',

  // Browns
  'brown':          '#964B00',
  'coffee':         '#6F4E37',
  'camel':          '#C19A6B',
  'tan':            '#D2B48C',
  'chocolate':      '#7B3F00',

  // Reds & Pinks
  'red':            '#FF0000',
  'dark red':       '#8B0000',
  'burgundy':       '#800020',
  'wine':           '#722F37',
  'maroon':         '#800000',
  'rust':           '#B7410E',
  'coral':          '#FF7F50',
  'orange':         '#FFA500',
  'peach':          '#FFCBA4',
  'pink':           '#FFC0CB',
  'hot pink':       '#FF69B4',
  'fuchsia':        '#FF00FF',
  'rose':           '#FF007F',
  'blush':          '#DE5D83',
  'dusty pink':     '#D4A0A0',
  'baby pink':      '#F4C2C2',

  // Blues
  'blue':           '#0000FF',
  'navy':           '#000080',
  'navy blue':      '#000080',
  'midnight blue':  '#191970',
  'royal blue':     '#4169E1',
  'sky blue':       '#87CEEB',
  'baby blue':      '#89CFF0',
  'light blue':     '#ADD8E6',
  'cobalt blue':    '#0047AB',
  'denim blue':     '#1560BD',
  'teal':           '#008080',
  'turquoise':      '#40E0D0',
  'aqua':           '#00FFFF',
  'cyan':           '#00FFFF',
  'powder blue':    '#B0E0E6',

  // Greens
  'green':          '#008000',
  'dark green':     '#006400',
  'olive':          '#808000',
  'olive green':    '#6B8E23',
  'mint':           '#98FF98',
  'mint green':     '#98FF98',
  'sage':           '#BCB88A',
  'forest green':   '#228B22',
  'lime':           '#00FF00',
  'emerald':        '#50C878',
  'army green':     '#4B5320',
  'bottle green':   '#006A4E',

  // Purples & Violets
  'purple':         '#800080',
  'violet':         '#EE82EE',
  'lavender':       '#E6E6FA',
  'lilac':          '#C8A2C8',
  'mauve':          '#E0B0FF',
  'plum':           '#8E4585',
  'indigo':         '#4B0082',
  'grape':          '#6F2DA8',

  // Yellows & Golds
  'yellow':         '#FFFF00',
  'mustard':        '#FFDB58',
  'mustard yellow': '#FFDB58',
  'gold':           '#FFD700',
  'lemon':          '#FFF44F',
  'butter':         '#FFFAA0',

  // Multicolor / Special — note: Prisma `colorHex` is a regular String, so these sentinels are fine
  'multicolor':     '#MULTICOLOR',
  'multi':          '#MULTICOLOR',
  'printed':        '#PRINTED',
  'floral':         '#FLORAL',
  'leopard':        '#C19A6B',
  'zebra':          '#FFFFFF',
  'camouflage':     '#78866B',
  'tie dye':        '#TIEDYE',
  'denim':          '#1560BD',
};

function getColorHex(colorName) {
  if (!colorName) return '#000000';
  const key = colorName.toLowerCase().trim();
  return colorMap[key] || '#000000';
}

module.exports = colorMap;
module.exports.getColorHex = getColorHex;
