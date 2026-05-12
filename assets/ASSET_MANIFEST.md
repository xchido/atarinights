# Asset Manifest

This directory contains all static assets used by AtariNights.com.
Both the original PNG files and the optimized WebP versions (served via CloudFront CDN) are included.

## CDN URL Mapping

When re-hosting, replace these URLs in the codebase with your new hosting paths:

| Asset | CDN URL (in code) | Local File |
|-------|-------------------|------------|
| About Hero | `https://d2xsxph8kpxj0f.cloudfront.net/.../about-hero-SGGaspmE7x9FEzzH8RPy6E.webp` | about-hero.webp / about-hero.png |
| Arcade Interior | `https://d2xsxph8kpxj0f.cloudfront.net/.../arcade-interior-hahzkJNVxgHo839iGJSKEr.webp` | arcade-interior.webp / arcade-interior.png |
| Blog: Free Play CA | `https://d2xsxph8kpxj0f.cloudfront.net/.../blog-freeplay-california-DEzhT8bkhGdrwvetbYvUuP.webp` | blog-freeplay-california.webp / blog-freeplay-california.png |
| Blog: LA Arcades | `https://d2xsxph8kpxj0f.cloudfront.net/.../blog-la-arcades-2NMSJQpaghZfLuBKEBFk9x.webp` | blog-la-arcades.webp / blog-la-arcades.png |
| Blog: Pinball CA | `https://d2xsxph8kpxj0f.cloudfront.net/.../blog-pinball-california-S8gfT4PHqSXEEkvgBwjZRD.webp` | blog-pinball-california.webp / blog-pinball-california.png |
| Blog: SD Arcades | `https://d2xsxph8kpxj0f.cloudfront.net/.../blog-sd-arcades-YPNBZeMMFjhT77ZCB3yfvx.webp` | blog-sd-arcades.webp / blog-sd-arcades.png |
| Blog: SF Barcades | `https://d2xsxph8kpxj0f.cloudfront.net/.../blog-sf-barcades-9J29z3LpAfsdtM6WwjUxkS.webp` | blog-sf-barcades.webp / blog-sf-barcades.png |
| Delaware Expansion | `https://d2xsxph8kpxj0f.cloudfront.net/.../delaware-expansion-hero-AdTRFtsCT8WBUnqFbgrUXu.webp` | delaware-expansion-hero.webp / delaware-expansion-hero.png |
| Events Hero | `https://d2xsxph8kpxj0f.cloudfront.net/.../events-hero-YZg5DvfEzib2szuigEABA3.webp` | events-hero.webp / events-hero.png |
| Hero Banner | `https://d2xsxph8kpxj0f.cloudfront.net/.../hero-banner-Q2BbRbHzanEMDhBSpJwY4f.webp` | hero-banner.webp / hero-banner.png |
| Splash Cabinet | `https://d2xsxph8kpxj0f.cloudfront.net/.../splash-cabinet-ivpQAKKWH2tCUFZAnTP9Bb.webp` | splash-cabinet.webp / splash-cabinet.png |
| US Map Retro | `https://d2xsxph8kpxj0f.cloudfront.net/.../us-map-retro-RqqnPUKGc7aQYF4bFGpvBQ.webp` | us-map-retro.webp / us-map-retro.png |
| OG Image (Twitter) | `/manus-storage/og-image-twitter_d328108f.png` | og-image-twitter_d328108f.png |
| California Map | (referenced in code) | california-map-pixel.png |
| OG Image (general) | (referenced in code) | og-image.png |

## Facebook Social Media Assets (not used on site, for social media profiles)

| Asset | Local File |
|-------|------------|
| FB Cover Photo | fb-cover-photo.png |
| FB Post Launch | fb-post-launch.png |
| FB Post Venue Spotlight | fb-post-venue-spotlight.png |
| FB Profile Pic | fb-profile-pic.png |

## Notes

- The CloudFront base path is: `https://d2xsxph8kpxj0f.cloudfront.net/310519663569159339/mVbh6ie3Em5UNHaTTrs7Uv/`
- The `/manus-storage/` path is served via Express proxy (signed S3 redirect)
- When migrating, do a find-and-replace of the CloudFront URLs with your new CDN/hosting paths
