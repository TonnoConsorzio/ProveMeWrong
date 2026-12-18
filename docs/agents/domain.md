# Domain docs

How the engineering skills should consume this repo's domain documentation when exploring the codebase.

## Before exploring, read these

- `GLOSSARY.md` at the repo root, or
- `GLOSSARY-MAP.md` at the repo root if it exists: it points at one `GLOSSARY.md` per context. Read each one relevant to the topic.
- `docs/adr/`: read ADRs that touch the area you're about to work in. In multi-context repos, also check `src/<context>/docs/adr/` for context-scoped decisions.

If any of these files don't exist, proceed silently. Don't flag their absence; don't suggest creating them upfront. Create them when terms or decisions actually get resolved.

## File structure

This is a single-context repo: keep `GLOSSARY.md` at the root and ADRs in `docs/adr/`.

## Use the glossary's vocabulary

When output names a domain concept (in an issue title, a refactor proposal, a hypothesis, or a code symbol), use the term defined in `GLOSSARY.md`. If a needed concept is missing, note the gap for a later domain-modeling pass.

## Flag ADR conflicts

If output contradicts an existing ADR, surface the conflict explicitly rather than silently overriding it.
