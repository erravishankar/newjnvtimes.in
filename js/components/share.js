/* Reusable WhatsApp Share, Copy Link, Zero-CLS Ad Slot & Graceful Empty State */

export function whatsappShareUrl(title, url) {
  const text = `${title}\n${url}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function renderAdSlot(slotId, variant = 'in-feed') {
  const minHeight = variant === 'banner' ? 96 : variant === 'rectangle' ? 250 : 112;
  return `
    <aside class="ad-slot-shell glass" aria-label="Sponsored slot" style="min-height:${minHeight}px;">
      <span class="ad-slot-label">Sponsored · AdSense Ready</span>
      <div class="ad-slot-placeholder">Ad Slot: <code>${slotId}</code> · Zero-CLS ${minHeight}px reserved</div>
    </aside>`;
}

export function renderEmptyState({ title = 'No matches found', desc = 'Try a different keyword or reset your filters to browse all entries.', buttonId = '', buttonLabel = 'Reset Filters' }) {
  return `
    <div class="empty-state empty-state-rich">
      <div class="empty-state-icon" aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/><path d="M8 11h6"/></svg>
      </div>
      <h3>${title}</h3>
      <p>${desc}</p>
      ${buttonId ? `<button type="button" class="btn btn-primary btn-sm" id="${buttonId}">${buttonLabel}</button>` : ''}
    </div>`;
}
