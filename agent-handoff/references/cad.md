# CAD profile

## Evidence to collect

- `result/` — SLDPRT/STEP and exported views.
- `result/readback.txt` — mass, bounding box, hole positions, interference count, rebuild errors, units, material.
- `result/*.png` — screenshots taken after reopening the file.

## Acceptance checklist

Merge these into `acceptance.md`:

1. The file reopens in a new session without rebuild errors.
2. Mass is within the tolerance stated in `acceptance.md`.
3. Bounding box matches the drawing or spec.
4. Hole count, diameter, and positions match the spec.
5. Interference count is zero, or matches the approved list.
6. Units and material match the spec.
7. Screenshot shows the expected configuration, not a cached view.

## Reviewer constraints

- Judge from readback values and screenshots, never from the builder's description.
- If a value cannot be read, mark `UNVERIFIABLE`; do not estimate.
- Do not modify the model.
