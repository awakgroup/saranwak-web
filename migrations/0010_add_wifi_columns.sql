-- Migration 0010: Add WiFi speed and suitability columns to places table
ALTER TABLE places ADD COLUMN wifi_download_mbps REAL;
ALTER TABLE places ADD COLUMN wifi_upload_mbps REAL;
ALTER TABLE places ADD COLUMN wifi_suitability TEXT;
ALTER TABLE places ADD COLUMN wifi_tested_at TEXT;
