import ExcelJS from 'exceljs';

const COLUMNS = [
  { header: 'sku', key: 'sku', width: 22 },
  { header: 'name', key: 'name', width: 32 },
  { header: 'description', key: 'description', width: 48 },
  { header: 'brand', key: 'brand', width: 18 },
  { header: 'categoryslug', key: 'categoryslug', width: 22 },
  { header: 'basePriceRupees', key: 'basepricerupees', width: 16 },
  { header: 'discountedPriceRupees', key: 'discountedpricerupees', width: 20 },
  { header: 'gstRate', key: 'gstrate', width: 10 },
  { header: 'gender', key: 'gender', width: 10 },
  { header: 'material', key: 'material', width: 18 },
  { header: 'fabric', key: 'fabric', width: 18 },
  { header: 'size', key: 'size', width: 10 },
  { header: 'color', key: 'color', width: 14 },
  { header: 'colorHex', key: 'colorhex', width: 12 },
  { header: 'stock', key: 'stock', width: 10 },
  { header: 'additionalPriceRupees', key: 'additionalpricerupees', width: 20 },
  { header: 'imageUrl1', key: 'imageurl1', width: 32 },
  { header: 'imageUrl2', key: 'imageurl2', width: 32 },
  { header: 'imageUrl3', key: 'imageurl3', width: 32 },
  { header: 'imageUrl4', key: 'imageurl4', width: 32 },
  { header: 'imageUrl5', key: 'imageurl5', width: 32 },
  { header: 'isFeatured', key: 'isfeatured', width: 12 },
  { header: 'tags', key: 'tags', width: 28 },
];

export async function buildImportTemplateBuffer(): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'QuickXKart';
  wb.created = new Date();
  const ws = wb.addWorksheet('Products');
  ws.columns = COLUMNS;

  // Sample row
  ws.addRow({
    sku: 'QXK-SAMPLE-RED-M',
    name: 'Sample Cotton T-Shirt',
    description: 'Soft round-neck cotton tee. 180 GSM.',
    brand: 'QuickXKart',
    categoryslug: 'men-t-shirts',
    basepricerupees: 599,
    discountedpricerupees: 499,
    gstrate: '5',
    gender: 'MALE',
    material: 'Cotton',
    fabric: '100% Cotton',
    size: 'M',
    color: 'Red',
    colorhex: '#D32F2F',
    stock: 25,
    additionalpricerupees: 0,
    imageurl1: 'https://example.com/sample-tshirt-1.jpg',
    imageurl2: '',
    imageurl3: '',
    imageurl4: '',
    imageurl5: '',
    isfeatured: false,
    tags: 'cotton,red,casual',
  });

  // Bold header row
  ws.getRow(1).eachCell((cell) => {
    cell.font = { bold: true };
  });

  const arrayBuffer = await wb.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer as ArrayBuffer);
}
