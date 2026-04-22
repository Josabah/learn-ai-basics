# Layering and dependency direction

Layering groups code by technical concern so that each layer can change with less ripple. A common stack is presentation, application (use cases), domain, and infrastructure.

## Dependency rule

Source dependencies should point inward: outer layers depend on inner abstractions, not the reverse. The domain layer should not import HTTP frameworks or databases. When the domain needs persistence, it depends on interfaces (ports) that infrastructure implements (adapters).

## Why it helps

Tests run faster when domain logic does not boot a web server. Teams can swap SQLite for Postgres behind the same port. The cost is ceremony: you map DTOs at boundaries and resist "just one import" shortcuts that leak infrastructure upward.

## Common mistakes

Fat controllers that contain business rules. Anemic domain models where all logic lives in services. "Shared kernel" packages that become a junk drawer and create hidden coupling across features.
