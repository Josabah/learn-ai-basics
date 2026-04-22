# Hexagonal architecture (ports and adapters)

Hexagonal architecture, also called ports and adapters, centers the application on the domain. The outside world talks through adapters that translate HTTP, messages, or CLI into calls the application understands.

## Ports

A port is an interface the application defines: what it needs from the outside (load order, send email) or what it offers to the outside (query catalog, place order). Ports are expressed in domain language, not SQL or JSON field names.

## Adapters

An adapter implements a port for a specific technology. The same "payment" port might have a Stripe adapter in production and an in-memory adapter in tests. Swapping adapters should not require changing domain rules.

## Testing payoff

You can drive use cases with fake adapters and keep feedback loops short. Integration tests then prove a real adapter honors the port contract.
