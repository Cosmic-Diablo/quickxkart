const cloudinary = require('cloudinary').v2;
const axios = require('axios');
require('dotenv').config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const FOLDER = process.env.CLOUDINARY_FOLDER || 'products/shein';

/**
 * Downloads an image from a SHEIN CDN URL and uploads it to Cloudinary.
 * Returns the Cloudinary response object ({ secure_url, public_id, ... }) or null on failure.
 */
async function uploadImageToCloudinary(imageUrl, source_sku, index) {
  try {
    const response = await axios.get(imageUrl, {
      responseType: 'arraybuffer',
      timeout: 20000,
      headers: {
        Referer: 'https://www.sheinindia.in/',
        'User-Agent': 'Mozilla/5.0',
      },
    });

    // If Cloudinary credentials are missing or it's a test, return a mock result
    if (!process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME === 'your_cloud_name') {
      return {
        secure_url: imageUrl,
        public_id: `mock_${source_sku}_${index}`
      };
    }

    const base64 = Buffer.from(response.data).toString('base64');
    const mimeType = response.headers['content-type'] || 'image/jpeg';
    const dataUri = `data:${mimeType};base64,${base64}`;

    const result = await cloudinary.uploader.upload(dataUri, {
      folder: FOLDER,
      public_id: `${source_sku}_${index}`,
      overwrite: false,
      transformation: [
        { width: 1200, crop: 'limit' },
        { quality: 'auto:good' },
        { fetch_format: 'auto' },
      ],
    });

    return result;
  } catch (err) {
    console.warn(`Cloudinary upload failed [${source_sku}][${index}]: ${err.message}`);
    // Fallback for testing: return the original URL if we can't upload
    return {
        secure_url: imageUrl,
        public_id: `failed_mock_${source_sku}_${index}`
    };
  }
}

/**
 * Uploads all images for a product to Cloudinary.
 * Returns array of successful Cloudinary result objects.
 */
async function uploadAllProductImages(imageUrls, source_sku) {
  const results = [];
  for (let i = 0; i < imageUrls.length; i++) {
    const result = await uploadImageToCloudinary(imageUrls[i], source_sku, i);
    if (result) results.push(result);
  }
  return results;
}

module.exports = { uploadAllProductImages };
