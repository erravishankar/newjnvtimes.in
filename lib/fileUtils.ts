/* ==========================================================================
   Spark-Plan Friendly File & Image URL Utilities (/lib/fileUtils.ts)
   Converts Google Drive share links into direct preview/download HTTPS URLs.
   Supports Google Drive, Cloudinary, GitHub raw, and standard HTTPS links.
   ========================================================================== */

const DRIVE_PATTERNS: RegExp[] = [
  /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]{10,})/,
  /drive\.google\.com\/open\?id=([a-zA-Z0-9_-]{10,})/,
  /drive\.google\.com\/uc\?(?:[^#]*&)?id=([a-zA-Z0-9_-]{10,})/
];

export function extractGoogleDriveId(url: string): string | null {
  const input = (url || '').trim();
  for (const re of DRIVE_PATTERNS) {
    const match = input.match(re);
    if (match?.[1]) return match[1];
  }
  return null;
}

export function isValidHttpsUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function toDirectDownloadUrl(url: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  const driveId = extractGoogleDriveId(trimmed);
  if (driveId) {
    return `https://drive.google.com/uc?export=download&id=${encodeURIComponent(driveId)}`;
  }
  return trimmed;
}

export function toPreviewUrl(url: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  const driveId = extractGoogleDriveId(trimmed);
  if (driveId) {
    return `https://drive.google.com/file/d/${encodeURIComponent(driveId)}/preview`;
  }
  return trimmed;
}

export function detectFileSource(url: string): 'google-drive' | 'cloudinary' | 'github' | 'https' | 'local' {
  const trimmed = (url || '').trim();
  if (!trimmed || trimmed.startsWith('#')) return 'local';
  if (extractGoogleDriveId(trimmed)) return 'google-drive';
  if (/res\.cloudinary\.com/i.test(trimmed)) return 'cloudinary';
  if (/raw\.githubusercontent\.com|github\.com/i.test(trimmed)) return 'github';
  if (isValidHttpsUrl(trimmed)) return 'https';
  return 'local';
}
