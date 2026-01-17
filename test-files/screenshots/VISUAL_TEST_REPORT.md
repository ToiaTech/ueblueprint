# UEBlueprint Visual Test Report

## Test Summary

- **Date**: 2026-01-17T15:14:21.423Z
- **Total Tests**: 14
- **Passed**: 7
- **Warnings**: 0
- **Errors**: 7

## Page Tests

| Test | Description | Nodes | Pins | Links | Status |
|------|-------------|-------|------|-------|--------|
| test-viewer | Test Viewer Page with multiple node types | 5 | 10 | 0 | ❌ ERROR |
| main-blueprint | Main index.html with WallSconce blueprint | 17 | 37 | 19 | ✅ PASS |
| debug-page | Debug page (empty blueprint) | 0 | 0 | 0 | ✅ PASS |

## T3D File Paste Tests

| Test | Description | Parsed | Nodes | Pins | Links | Status |
|------|-------------|--------|-------|------|-------|--------|
| blueprint-event | Event Node (BeginPlay) | Yes | 1 | 2 | 0 | ✅ PASS |
| blueprint-function-call | Function Call Node | Yes | 1 | 3 | 0 | ✅ PASS |
| blueprint-variable | Variable Get Node | Yes | 1 | 1 | 0 | ✅ PASS |
| blueprint-comment | Comment Node | Yes | 1 | 0 | 0 | ✅ PASS |
| complex-graph | Complex Graph with connections | Yes | 2 | 5 | 1 | ✅ PASS |
| sound-cue-node | Sound Cue Node (may fail) | No | 0 | 0 | 0 | ❌ ERROR |
| pcg-node | PCG Editor Node (may fail) | No | 0 | 0 | 0 | ❌ ERROR |
| niagara-node | Niagara Node (may fail) | No | 0 | 0 | 0 | ❌ ERROR |
| material-expression | Material Expression (may fail) | No | 0 | 0 | 0 | ❌ ERROR |
| blueprint-knot | Knot Node (may fail) | No | 0 | 0 | 0 | ❌ ERROR |
| blueprint-macro | Macro Instance (may fail) | No | 0 | 0 | 0 | ❌ ERROR |

## Visual Issues Found

### test-viewer

- ❌ **ERROR**: Blueprint element is not visible
- ❌ **ERROR**: Could not get blueprint bounding box: locator.boundingBox: Error: strict mode violation: locator('ueb-blueprint') resolved to 5 elements:
    1) <ueb-blueprint class="" data-zoom="0" data-focused="false" data-type="BLUEPRINT" data-selecting="false" data-scrolling="false">…</ueb-blueprint> aka getByText('ⓘ Zoom 1:1 BLUEPRINT Event')
    2) <ueb-blueprint class="" data-zoom="0" data-focused="false" data-type="BLUEPRINT" data-selecting="false" data-scrolling="false">…</ueb-blueprint> aka getByText('ⓘ Zoom 1:1 BLUEPRINT Branch')
    3) <ueb-blueprint class="" data-zoom="0" data-focused="false" data-type="BLUEPRINT" data-selecting="false" data-scrolling="false">…</ueb-blueprint> aka getByText('ⓘ Zoom 1:1 BLUEPRINT Get')
    4) <ueb-blueprint class="" data-zoom="0" data-focused="false" data-type="BLUEPRINT" data-selecting="false" data-scrolling="false">…</ueb-blueprint> aka getByText('ⓘ Zoom 1:1 BLUEPRINT My')
    5) <ueb-blueprint class="" data-zoom="0" data-focused="false" data-type="BLUEPRINT" data-selecting="false" data-scrolling="false">…</ueb-blueprint> aka getByText('ⓘ Zoom 1:1 BLUEPRINT This is')

Call log:
  - waiting for locator('ueb-blueprint')



## Screenshots

All screenshots are saved in the `screenshots/` directory:

- `test-viewer.png` - Test Viewer Page with multiple node types
- `main-blueprint.png` - Main index.html with WallSconce blueprint
- `debug-page.png` - Debug page (empty blueprint)
- `blueprint-event.png` - Event Node (BeginPlay)
- `blueprint-function-call.png` - Function Call Node
- `blueprint-variable.png` - Variable Get Node
- `blueprint-comment.png` - Comment Node
- `complex-graph.png` - Complex Graph with connections
- `sound-cue-node.png` - Sound Cue Node (may fail)
- `pcg-node.png` - PCG Editor Node (may fail)
- `niagara-node.png` - Niagara Node (may fail)
- `material-expression.png` - Material Expression (may fail)
- `blueprint-knot.png` - Knot Node (may fail)
- `blueprint-macro.png` - Macro Instance (may fail)

## Recommendations

### T3D Format Support

The following T3D formats failed to parse:
- sound-cue-node: Sound Cue Node (may fail)
- pcg-node: PCG Editor Node (may fail)
- niagara-node: Niagara Node (may fail)
- material-expression: Material Expression (may fail)
- blueprint-knot: Knot Node (may fail)
- blueprint-macro: Macro Instance (may fail)

This is expected behavior for formats that are not yet supported or require specific UE clipboard format.

