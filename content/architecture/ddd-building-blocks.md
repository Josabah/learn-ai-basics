# Domain-driven design building blocks

DDD is a set of practices for modeling complex business logic so that code and language stay aligned with how experts talk about the work.

## Ubiquitous language

Use the same terms in conversations, UI, and code. If the business says "policy period," avoid renaming it to "subscription window" in code unless there is a deliberate translation layer with a documented reason.

## Entities and value objects

Entities have identity that persists through changes (a customer id). Value objects are defined by their attributes and are immutable and interchangeable (money amount with currency). Mixing them blindly leads to accidental identity bugs.

## Aggregates

An aggregate is a consistency boundary: one root entity plus invariants enforced together. External references should point to the root id, not inner entities. Small aggregates reduce lock contention; large ones simplify cross-field rules but widen the transactional footprint.

## Bounded contexts

A bounded context is a model that is internally consistent. The same English word can mean different things in different contexts; translate at boundaries with anticorruption layers or explicit integration events.
