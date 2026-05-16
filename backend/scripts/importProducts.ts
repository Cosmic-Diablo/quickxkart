import fs from 'fs';
import { parse } from 'csv-parse';
import { prisma } from '../src/config/db';
import { slugify } from '../src/utils/slugify';

async function main() {
  const filePath = process.argv[2];
  if (!filePath) {
    console.error('Usage: tsx scripts/importProducts.ts <path-to-csv>');
    process.exit(1);
  }

  if (!fs.existsSync(filePath)) {
    console.error(`File not found: ${filePath}`);
    process.exit(1);
  }

  console.log(`Reading CSV from ${filePath}...`);

  const records: any[] = [];
  const parser = fs.createReadStream(filePath).pipe(
    parse({
      columns: true,
      skip_empty_lines: true,
      bom: true, // handle UTF-8 BOM
    })
  );

  for await (const record of parser) {
    records.push(record);
  }

  const totalRows = records.length;
  console.log(`Parsed ${totalRows} rows from CSV.`);

  // Upsert categories
  const categoryNames = new Set<string>();
  for (const row of records) {
    const catName = row['Website Product Category']?.trim();
    if (catName) categoryNames.add(catName);
  }

  let categoriesCreated = 0;
  for (const name of categoryNames) {
    const catSlug = slugify(name);
    await prisma.category.upsert({
      where: { slug: catSlug },
      update: {},
      create: {
        name,
        slug: catSlug,
        isActive: true,
        sortOrder: 0,
      },
    });
    categoriesCreated++;
  }

  console.log(`Verified/Created ${categoriesCreated} categories.`);

  let importedProducts = 0;
  let importedVariants = 0;

  for (let i = 0; i < totalRows; i++) {
    const row = records[i];
    try {
      const name = row['Name']?.trim();
      if (!name) continue; // Skip rows without name

      const slug = slugify(name);
      const catName = row['Website Product Category']?.trim();
      const basePricePaise = row['Sales Price'] ? Math.round(parseFloat(row['Sales Price']) * 100) : 0;
      const description = row['Description for the website']?.trim() || '';
      
      const catSlug = catName ? slugify(catName) : '';
      let categoryId = 1; // default fallback if needed, but we look it up
      if (catSlug) {
        const cat = await prisma.category.findUnique({ where: { slug: catSlug } });
        if (cat) categoryId = cat.id;
      }

      // Upsert Product
      const product = await prisma.product.upsert({
        where: { slug },
        update: {
          name,
          description,
          basePrice: basePricePaise,
          categoryId,
          isFeatured: false,
          isDeleted: false,
        },
        create: {
          name,
          slug,
          description,
          basePrice: basePricePaise,
          categoryId,
          isFeatured: false,
          isDeleted: false,
        },
      });

      // Handle Variant
      const sku = row['Internal Reference']?.trim() || `${slug}-${i}`;
      let sizeStr = row['Product Attributes']?.trim() || 'FREE_SIZE';
      let colorStr = row['Product Values']?.trim() || 'N/A';
      
      // Basic fallback to FREE_SIZE if not a valid Size enum
      const validSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'FREE_SIZE'];
      if (!validSizes.includes(sizeStr.toUpperCase())) {
        sizeStr = 'FREE_SIZE';
      } else {
        sizeStr = sizeStr.toUpperCase();
      }

      await prisma.productVariant.upsert({
        where: { sku },
        update: {
          size: sizeStr as any,
          color: colorStr,
          stock: 10, // Default stock as requested
          status: 'ACTIVE',
        },
        create: {
          productId: product.id,
          sku,
          size: sizeStr as any,
          color: colorStr,
          stock: 10,
          status: 'ACTIVE',
        },
      });
      importedVariants++;

      // Handle Image
      const existingImages = await prisma.productImage.findMany({ where: { productId: product.id } });
      if (existingImages.length === 0) {
        await prisma.productImage.create({
          data: {
            productId: product.id,
            cloudinaryId: 'placeholder',
            url: `https://placehold.co/400x500/1a1a2e/ffffff?text=QuickXKart`,
            isPrimary: true,
          },
        });
      }

      importedProducts++;

      if (importedProducts > 0 && importedProducts % 10 === 0) {
        console.log(`Imported ${importedProducts}/${totalRows} products...`);
      }
    } catch (err: any) {
      console.warn(`Warning: Failed to import row ${i + 1}: ${err.message}`);
    }
  }

  console.log(`✅ Import complete: ${importedProducts} products, ${importedVariants} variants, ${categoriesCreated} categories created/verified`);
}

main().catch(console.error);
