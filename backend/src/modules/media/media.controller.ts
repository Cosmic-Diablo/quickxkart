import type { Request, Response } from 'express';
import { cloudinary } from '../../config/cloudinary.js';
import { prisma } from '../../config/db.js';
import { AppError } from '../../middleware/errorHandler.js';

// ── POST /media/upload ──────────────────────────────────────────────────────

export async function upload(req: Request, res: Response) {
  if (!req.file) {
    throw new AppError(400, 'INVALID_REQUEST', 'No file provided');
  }

  const productId = req.body.productId ? Number(req.body.productId) : undefined;
  const isPrimary = req.body.isPrimary === 'true';
  const altText = req.body.altText as string | undefined;
  const sortOrder = req.body.sortOrder ? Number(req.body.sortOrder) : 0;

  // Upload to Cloudinary
  const result = await new Promise<{
    public_id: string;
    secure_url: string;
  }>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'quickxkart/products',
        resource_type: 'image',
        transformation: [
          { quality: 'auto', fetch_format: 'auto' },
          { width: 1200, height: 1200, crop: 'limit' },
        ],
      },
      (error, result) => {
        if (error || !result) {
          reject(error ?? new Error('Upload failed'));
        } else {
          resolve({ public_id: result.public_id, secure_url: result.secure_url });
        }
      },
    );
    stream.end(req.file!.buffer);
  });

  // If productId provided, save to ProductImage
  let image = null;
  if (productId) {
    // If setting as primary, unset previous primary
    if (isPrimary) {
      await prisma.productImage.updateMany({
        where: { productId, isPrimary: true },
        data: { isPrimary: false },
      });
    }

    image = await prisma.productImage.create({
      data: {
        productId,
        cloudinaryId: result.public_id,
        url: result.secure_url,
        altText: altText ?? null,
        sortOrder,
        isPrimary,
      },
    });
  }

  res.status(201).json({
    success: true,
    data: {
      cloudinaryId: result.public_id,
      url: result.secure_url,
      image,
    },
  });
}

// ── DELETE /media/:cloudinaryId ─────────────────────────────────────────────

export async function remove(req: Request, res: Response) {
  const cloudinaryId = String(req.params['cloudinaryId'] ?? '');
  if (!cloudinaryId) {
    throw new AppError(400, 'INVALID_REQUEST', 'Cloudinary ID is required');
  }

  // Delete from Cloudinary
  const fullId = `quickxkart/products/${cloudinaryId}`;
  try {
    await cloudinary.uploader.destroy(fullId);
  } catch {
    // Log but don't fail — image may already be deleted from Cloudinary
  }

  // Delete from DB
  await prisma.productImage.deleteMany({
    where: { cloudinaryId: { contains: cloudinaryId } },
  });

  res.json({ success: true, data: { message: 'Image deleted' } });
}
