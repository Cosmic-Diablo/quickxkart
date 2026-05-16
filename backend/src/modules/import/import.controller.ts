import type { Request, Response } from 'express';
import { AppError } from '../../middleware/errorHandler.js';
import * as importService from './import.service.js';
import { buildImportTemplateBuffer } from './import.template.js';

export async function uploadProducts(req: Request, res: Response) {
  if (!req.user) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  if (!req.file) throw new AppError(400, 'NO_FILE', 'No file uploaded under field "file"');

  const job = await importService.runImportJob({
    buffer: req.file.buffer,
    filename: req.file.originalname,
    adminId: req.user.id,
  });
  res.status(201).json({ success: true, data: job });
}

export async function listJobs(req: Request, res: Response) {
  if (!req.user) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  const page = Number(req.query['page'] ?? 1);
  const limit = Number(req.query['limit'] ?? 20);
  const result = await importService.listImportJobs(req.user.id, page, limit);
  res.json({ success: true, data: result.jobs, pagination: { total: result.total, page, limit } });
}

export async function getJob(req: Request, res: Response) {
  const id = Number(req.params['id']);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, 'INVALID_REQUEST', 'Invalid job id');
  }
  const job = await importService.getImportJob(id);
  res.json({ success: true, data: job });
}

export async function downloadTemplate(_req: Request, res: Response) {
  const buf = await buildImportTemplateBuffer();
  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  );
  res.setHeader('Content-Disposition', 'attachment; filename="quickxkart-import-template.xlsx"');
  res.send(buf);
}
