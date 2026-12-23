-- Migration 0011: Add Meeting Room facility tag
INSERT INTO tags (id, name, slug, type)
SELECT '8b4e9c21-6c4d-4d6f-9e8b-3c9f7b1a2d4e', 'Meeting Room', 'meeting-room', 'facility'
WHERE NOT EXISTS (
    SELECT 1 FROM tags WHERE slug = 'meeting-room'
);
