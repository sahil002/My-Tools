-- Shorten the two published tool metadata records flagged by the December 12 SEO audit.
-- Apply this migration only when releasing the matching application changes.
UPDATE public.tools
SET
  seo_title = 'Compound Interest Calculator | PRBSolver',
  seo_description = 'Estimate compound growth with an initial deposit, monthly contributions and flexible compounding settings. View your projected balance, total contributions and interest earned.',
  updated_at = now()
WHERE slug = 'compound-interest-calculator';

UPDATE public.tools
SET
  seo_title = 'Image Compressor for JPG, PNG & WebP | PRBSolver',
  seo_description = 'Compress and convert JPG, PNG and WebP images in your browser. Adjust quality, compare file sizes and download optimized images privately.',
  updated_at = now()
WHERE slug = 'image-compressor';
