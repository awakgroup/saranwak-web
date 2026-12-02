-- Migration 0009: Remove Lalito Coffee Bar (permanently closed)
DELETE FROM place_tags
WHERE place_id = 'fa320b12-9c44-486a-8b1e-7f610a123001'
   OR place_id IN (SELECT id FROM places WHERE slug = 'lalito-coffee');

DELETE FROM galleries
WHERE place_id = 'fa320b12-9c44-486a-8b1e-7f610a123001'
   OR place_id IN (SELECT id FROM places WHERE slug = 'lalito-coffee');

DELETE FROM places
WHERE id = 'fa320b12-9c44-486a-8b1e-7f610a123001'
   OR slug = 'lalito-coffee'
   OR LOWER(name) LIKE '%lalito%';
