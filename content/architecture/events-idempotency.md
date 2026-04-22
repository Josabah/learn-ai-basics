# Events, outbox, and idempotency

Event-driven design decouples producers and consumers in time. That power requires explicit handling of duplicates, ordering, and failures.

## At-least-once delivery

Most brokers deliver messages at least once. Consumers must be idempotent: processing the same message twice should not double-charge or double-ship. Use natural keys, idempotency keys, or deduplication tables.

## Outbox pattern

Write domain data and an outbox row in the same database transaction. A relay publishes from the outbox to the broker. This avoids dual-write bugs where the database commits but the message never sends.

## Ordering

Do not assume global order across topics. Design handlers for partial order: partition keys for per-entity sequence, sagas for multi-step compensation, or CRDTs when appropriate.
