# ILMA Global Academy — Blender 3D campus (concept model)

> Concept visualisation built from AI reference images. It is **not** a construction drawing and not the real school.

## Files
| File | Contents |
|---|---|
| `ILMA_GLOBAL_ACADEMY_PART_01.blend` | Phase 01 — campus masterplan & structural massing, collections `00_REFERENCE_IMAGES` … `14_CAMERAS` |
| `ILMA_GLOBAL_ACADEMY_PART_02.blend` | Phase 02 — individually modelled doors, windows, columns, balconies, railings, solar panels, dome parts, 3D signage (`DOORS_ALL`, `WINDOWS_ALL`, …) |
| `ILMA_GLOBAL_ACADEMY_FINAL.blend` | Phase 03 — final project: landscaping, fountain jets, walkway borders, side gates, 22 collections `00_…21_RENDER_SETTINGS`, cameras `CAMERA_01…10` |
| `renders/` | Cycles renders from every camera (+ `_contact_sheet.png`) |
| `scripts/` | Python (bpy) build scripts that generate the scene |

All textures, fonts and reference images are packed inside the .blend files. Units: 1 Blender unit = 1 foot.

## Open
```
blender ILMA_GLOBAL_ACADEMY_FINAL.blend
```
Numpad 0 = active camera; pick another camera in `20_CAMERAS` → right-click → Set Active Camera. F12 = render.

## Rebuild (Blender 5.x python / bpy)
```
cd scripts
ILMA_SCHEME=FINAL ILMA_PHASE=3 ILMA_BLEND=ILMA_GLOBAL_ACADEMY_FINAL.blend python build.py out_dir 64 all 1920 1080
```
`ILMA_LIGHT=day` gives a daylight variant instead of the evening lighting.
