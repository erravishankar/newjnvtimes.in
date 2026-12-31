# Daily Affiliate Commission Unlock Schedule (`02:00 IST`)

This guide documents automated daily approval of unlocked `pending` affiliate commissions on **`jnvtimes.in`** using [approve-unlocked-commissions.ts](../scripts/approve-unlocked-commissions.ts).

## Schedule Timing
- **IST:** `02:00` daily (`Asia/Kolkata`)
- **UTC Cron:** `30 20 * * *`

## GitHub Actions Example (`.github/workflows/affiliate-unlock.yml`)

```yaml
name: Affiliate Commission Unlock (02:00 IST)
on:
  schedule:
    - cron: '30 20 * * *'
  workflow_dispatch:
    inputs:
      apply:
        description: 'Set true to apply live updates (false = dry-run)'
        default: 'false'

jobs:
  unlock:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
      - run: npm ci
      - run: npm install --no-save firebase-admin
      - name: Run unlock script
        env:
          FIREBASE_SERVICE_ACCOUNT_JSON: ${{ secrets.FIREBASE_SERVICE_ACCOUNT_JSON }}
        run: |
          if [ "${{ github.event.inputs.apply }}" = "true" ] || [ "${{ github.event_name }}" = "schedule" ]; then
            node --experimental-strip-types scripts/approve-unlocked-commissions.ts --apply --limit=400
          else
            node --experimental-strip-types scripts/approve-unlocked-commissions.ts
          fi
```

## Safety Guardrails
- **Composite Index Required:** `affiliateCommissions` (`status` ASC, `unlockAt` ASC) — already declared in [firestore.indexes.json](../firestore.indexes.json).
- **Partial Refund & Clawback Exclusion:** Skips any document with `reversedAmount > 0` or `clawbackRequired === true`.
- **Audit Trail:** Writes immutable `approvalLogs/{logId}` records (client access blocked via `firestore.rules`).
- **Batch Cap:** Hard-capped at `450` operations/run (below Firestore's `500` batch limit).
- **Zero Secrets in Git:** Store `FIREBASE_SERVICE_ACCOUNT_JSON` exclusively in GitHub Actions Secrets / Vercel Environment Variables / GCP Secret Manager.
