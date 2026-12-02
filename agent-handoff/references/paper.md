# Paper profile

## Evidence to collect

- `sources/` — every cited PDF, note, or dataset the reviewer may need.
- `claims.csv` — `claim_id,claim,source_file,page,quote`
- `numbers.csv` — `value,unit,source,recompute`
- `draft/` — manuscript plus `manifest.md`

## Acceptance checklist

Merge these into `acceptance.md`:

1. Every `claim_id` appears in the draft at least once; no orphan claims.
2. Each claim's `quote` matches the cited page (exact or at least 20 contiguous words). Missing source means `UNVERIFIABLE`.
3. Each number in abstract, body, and conclusion matches `numbers.csv` and can be recomputed.
4. Terminology and notation are consistent across sections.
5. Citations follow the target venue style; no duplicate or missing entries.
6. Reviewer lists the 3 most likely rejection reasons, each tied to a section.
7. Word count and format limits are met.

## Reviewer constraints

- Do not rewrite the paper. Write a review only.
- Do not infer a citation from memory. If `sources/` lacks it, mark `UNVERIFIABLE`.
- Quote page numbers or line numbers from the provided files.

## Warning

An AI reviewer without source files will invent plausible citations. Never hand off a paper without `sources/`.
