-- QuickXKart: MySQL FULLTEXT index for product search
-- Run this AFTER the initial Prisma migration (prisma migrate dev)
-- This enables fast full-text search across 100k+ products

ALTER TABLE Product ADD FULLTEXT INDEX product_search_idx (name, description, brand, tags);
