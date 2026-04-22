# API and error design

Public APIs are contracts. Stability, predictable errors, and versioning reduce integration pain for clients and future you.

## Errors

Use problem details or a consistent JSON envelope with machine-readable codes (`INSUFFICIENT_FUNDS`) plus human text. Avoid leaking stack traces to clients. Map unexpected failures to generic 5xx with correlation ids for support.

## Versioning

Prefer additive changes. When breaking, version in the path or header and support overlap so clients can migrate. Document deprecation windows.

## Pagination and limits

Cursor pagination scales better than large offsets. Enforce max page sizes and rate limits to protect the database and neighbors on shared infrastructure.
