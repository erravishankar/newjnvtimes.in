/* ==========================================================================
   Spark-Plan Friendly File & Image URL Utilities (Browser ES Module)
   Mirrors /lib/fileUtils.ts for the live SPA preview.
   ========================================================================== */

const DRIVE_PATTERNS = [
  /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]{10,})/,
  /drive\.google\.com\/open\?id=([a-zA-Z0-9_-]{10,})/,
  /drive\.google\.com\/uc\?(?:[^#]*&)?id=([a-zA-Z0-9_-]{10,})/
];

export function extractGoogleDriveId(url) {
  const input = String(url || '').trim();
  for (const re of DRIVE_PATTERNS) {
    const match = input.match(re);
    if (match && match[1]) return match[1];
  }
  return null;
}

export function isValidHttpsUrl(url) {
  try {
    const parsed = new URL(String(url || '').trim());
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function toDirectDownloadUrl(url) {
  const trimmed = String(url || '').trim();
  if (!trimmed) return '';
  const driveId = extractGoogleDriveId(trimmed);
  if (driveId) {
    return `https://drive.google.com/uc?export=download&id=${encodeURIComponent(driveId)}`;
  }
  return trimmed;
}

export function toPreviewUrl(url) {
  const trimmed = String(url || '').trim();
  if (!trimmed) return '';
  const driveId = extractGoogleDriveId(trimmed);
  if (driveId) {
    return `https://drive.google.com/file/d/${encodeURIComponent(driveId)}/preview`;
  }
  return trimmed;
}

export function detectFileSource(url) {
  const trimmed = String(url || '').trim();
  if (!trimmed || trimmed.startsWith('#')) return 'local';
  if (extractGoogleDriveId(trimmed)) return 'google-drive';
  if (/res\.cloudinary\.com/i.test(trimmed)) return 'cloudinary';
  if (/raw\.githubusercontent\.com|github\.com/i.test(trimmed)) return 'github';
  if (isValidHttpsUrl(trimmed)) return 'https';
  return 'local';
}
