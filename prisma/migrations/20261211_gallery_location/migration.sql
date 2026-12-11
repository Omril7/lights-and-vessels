-- Optional location for gallery projects (e.g. "חיפה").
ALTER TABLE "GalleryProject"
  ADD COLUMN "location_he" TEXT,
  ADD COLUMN "location_en" TEXT;
