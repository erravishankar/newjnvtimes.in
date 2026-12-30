/* ==========================================================================
   OPTIONAL: Firebase Storage Helper (NOT required on Firebase Spark Free Plan)
   --------------------------------------------------------------------------
   jnvtimes.in uses direct HTTPS URLs (Google Drive / Cloudinary / GitHub)
   via js/services/file-utils.js and /lib/fileUtils.ts so zero Blaze billing
   account is needed. Uncomment and enable below only if you upgrade to Blaze.
   ========================================================================== */

export async function uploadPdfToStorage() {
  throw new Error(
    'Firebase Storage is disabled for Spark-plan compatibility. Paste a direct HTTPS URL (Google Drive, Cloudinary, or GitHub) instead.'
  );
}
