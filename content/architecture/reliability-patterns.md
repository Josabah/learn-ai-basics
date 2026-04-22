# Reliability: timeouts, retries, and bulkheads

Distributed systems fail partially. Architecture choices should make failure bounded and observable.

## Timeouts

Every outbound call needs a timeout. Without one, slow dependencies hold threads and cascade stalls. Pair timeouts with sensible retry policies that avoid retry storms.

## Retries

Retry idempotent operations with backoff and jitter. For non-idempotent steps, use deduplication or design the operation to be safe under retry (payment intents are a common pattern).

## Bulkheads

Isolate pools (thread pools, connection pools, queues) per dependency or customer tier so one noisy neighbor cannot exhaust shared resources. Circuit breakers stop calling a failing dependency for a cool-down period.

## Observability

Structured logs, metrics for latency and errors, and traces across services turn outages into diagnosable stories. Define SLOs on user-visible flows, not only single-machine CPU.
