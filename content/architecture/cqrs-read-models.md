# CQRS and read models

Command Query Responsibility Segregation separates the models used to update state from the models used to read state. It is optional complexity: adopt when read and write needs genuinely diverge.

## Commands and queries

Commands express intent to change state (place order, adjust inventory). Queries never mutate. Splitting paths lets you optimize writes for correctness and reads for shape and speed.

## Read models

A read model is a denormalized projection built from events or transactions. It can be rebuilt from history, which helps after schema mistakes. The tradeoff is eventual consistency: readers may lag writers briefly.

## When it pays off

High read/write asymmetry, different scaling, or reporting that would torture a normalized write model. When the domain is small, a single model plus careful SQL often wins.
