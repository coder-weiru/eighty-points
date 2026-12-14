# 0014. Configurable house rules per table

- Status: Accepted (2026-12-14, as recommended below)
- Date: 2026-12-13

## Context

80 Points varies from table to table. The spec already makes the warning limit (0, 1 or 2) a table setting, and other rules (must-play levels, dragging, pair doubling, the poor man's 20-point threshold) are house rules that other groups may play differently.

## Options

1. Hard-code the rules exactly as in SPEC.md, with only the warning limit configurable.
2. **A typed rules-config object, with SPEC.md's rules as the default**, fixed when the game starts and stored in the event log.
3. Free-form custom rules.

## Recommendation

Option 2, but expose only the warning limit in the v1 lobby. Internally, the engine reads every house rule from the config instead of constants, so a new toggle is a UI change, not an engine rewrite. Candidates: warning limit, must-play levels, dragging on or off, pair-doubling cap, poor man's threshold.

## Consequences

- Each game's rules are recorded with it, so old games replay correctly after defaults change.
- Tests must cover the default config fully; other combinations get lighter coverage.
