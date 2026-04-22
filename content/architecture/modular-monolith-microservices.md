# Modular monolith versus microservices

Both shapes can be healthy. The choice is about team topology, deployment independence, and operational maturity—not fashion.

## Modular monolith

A single deployable with strong internal module boundaries. Enforce boundaries with package structure, compile-time checks, or architecture tests. You get one network hop and simpler operations while still containing blast radius if modules stay decoupled.

## Microservices

Separate deployables that scale and fail independently. They shine when different parts have different scaling profiles or when different teams own lifecycles end to end. They cost distributed tracing, versioning, partial failures, and eventual consistency discipline.

## Migration path

Many successful systems start modular monolith and extract services when a boundary is stable and the pain of shared deployment outweighs the cost of distribution. Premature distribution often creates a distributed ball of mud.
