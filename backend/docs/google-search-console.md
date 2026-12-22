# Admin Google Search Console dashboard

Open `/admin/google-search-console` from the admin sidebar. The API route
`GET /api/admin/google-search-console` requires the existing admin session.

The report contains Google Search impressions, clicks, CTR and average position.
Impressions are not Google Analytics website page views. Charts show daily
performance, top returned pages by clicks and the device impression split.

## Connect a Google account

Enable **Google Search Console API** in the Google Cloud project and give the
chosen service account access to the HivraSoft Search Console property.
Set these variables in the **backend** `.env`:

```dotenv
GSC_CLIENT_EMAIL=your-service-account@your-project.iam.gserviceaccount.com
GSC_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY\n-----END PRIVATE KEY-----\n"
GSC_SITE_URL=sc-domain:hivrasoft.com
```

Use the exact property identifier. A URL-prefix property can instead be
`https://hivrasoft.com/`. Without `GSC_SITE_URL`, the server looks for an accessible
HivraSoft domain or HTTPS URL-prefix property.

Alternatively, set **one** credential method:

- `GSC_SERVICE_ACCOUNT_JSON` / `GOOGLE_SERVICE_ACCOUNT_JSON`: the service-account
  JSON, as one JSON string or base64-encoded JSON.
- `GOOGLE_APPLICATION_CREDENTIALS`: an absolute service-account JSON path, or a
  path relative to the backend directory. The file must be a service-account
  credential, not an arbitrary external credential configuration.
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`: an OAuth
  connection already authorized with `https://www.googleapis.com/auth/webmasters.readonly`.
  The `GSC_OAUTH_…` equivalents are also accepted.

`GOOGLE_CLIENT_EMAIL` / `GOOGLE_PRIVATE_KEY` aliases are accepted. Restart the
backend after changing environment variables. Never put private keys or refresh
tokens in `NEXT_PUBLIC_…` variables or commit credential files. A public API key
or OAuth client secret alone does not grant access to private search reports.

## Report behavior

- Defaults to the last 28 finalized days, ending three Pacific calendar days ago.
- Presets: 7, 28 and 90 days; custom ranges up to 366 days.
- Fifteen-minute server cache; Refresh bypasses the report cache. Concurrent
  requests for the same range share an upstream request.
- Only read-only Google APIs are used. Tokens and private keys are not returned
  to the browser or included in error messages.
- Missing credentials show setup guidance, not sample charts or fake zero totals.
- Google may omit anonymized queries and days without data. Breakdown failures
  show a warning while available report data remains visible.
- Query/page results are limited to Google's returned top 50 rows. Totals come
  from a separate aggregate query, not sums of those limited rows.

## Validation

```text
node scripts/test-search-console.cjs
npm run build --prefix backend
npm run build
```

The unit tests mock Google responses; a real connection still needs valid
credentials, an enabled API and access to the selected Search Console property.

References: [Search Analytics query](https://developers.google.com/webmaster-tools/v1/searchanalytics/query),
[authorization](https://developers.google.com/webmaster-tools/v1/how-tos/authorizing).
