-- Add admin toggle for the minimized floating gift pill button
ALTER TABLE freebie_settings
  ADD COLUMN IF NOT EXISTS is_mini_button_enabled BOOLEAN NOT NULL DEFAULT TRUE;
