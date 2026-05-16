import multer from 'multer';
import path from 'node:path';
import { env } from './env.js';

const ALLOWED_MIMETYPES = new Set([
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
  'application/vnd.ms-excel',                                         // .xls (legacy, rejected by ext check)
  'text/csv',
  'application/csv',
  'text/x-csv',
  'application/octet-stream', // browsers occasionally send this for valid xlsx
]);

const ALLOWED_EXTENSIONS = new Set(['.xlsx', '.csv']);

/**
 * Multer config for importing product XLSX/CSV files.
 *   - Memory storage (we parse the buffer directly)
 *   - Strict mimetype + extension whitelist (defence in depth)
 *   - File size cap from env.MAX_FILE_SIZE_MB (default 10MB)
 */
export const importUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.MAX_FILE_SIZE_MB * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      cb(new Error('Only .xlsx and .csv files are allowed'));
      return;
    }
    if (!ALLOWED_MIMETYPES.has(file.mimetype)) {
      cb(new Error(`Unsupported MIME type: ${file.mimetype}`));
      return;
    }
    cb(null, true);
  },
});
