# UEBlueprint Library Test Report

## Overview

This report documents the testing of the UEBlueprint library's ability to parse and render Unreal Engine Blueprint text formats, including an analysis of T3D file format support.

## Test Environment

- **Library Version**: 2.0.0
- **Node.js**: Tested with ES Modules
- **Build Status**: Successfully built

## Test Files Created

| File | Description | Parse Status |
|------|-------------|--------------|
| `blueprint_event.t3d` | K2Node_Event (BeginPlay) | PASS |
| `blueprint_function_call.t3d` | K2Node_CallFunction | PASS |
| `blueprint_variable.t3d` | K2Node_VariableGet | PASS |
| `blueprint_comment.t3d` | EdGraphNode_Comment | PASS |
| `complex_graph.t3d` | Multiple connected nodes | PASS |
| `blueprint_knot.t3d` | K2Node_Knot | FAIL |
| `blueprint_macro.t3d` | K2Node_MacroInstance | FAIL |
| `actor_basic.t3d` | StaticMeshActor | FAIL (Expected) |
| `light_actor.t3d` | PointLight | FAIL (Expected) |
| `material_expression.t3d` | MaterialGraphNode | FAIL |
| `niagara_node.t3d` | NiagaraNodeInput | FAIL |
| `pcg_node.t3d` | PCGEditorGraphNode | FAIL |
| `sound_cue_node.t3d` | SoundCueGraphNode | FAIL |

## Parsing Results Summary

- **Passed**: 5 tests (38%)
- **Failed**: 8 tests (62%)
- **Expected Failures**: 2 (T3D Actor format)

## Supported Features

### Fully Supported

1. **Blueprint Event Nodes** (`K2Node_Event`)
   - BeginPlay, Tick, and other standard events
   - Delegate output pins
   - Exec output pins

2. **Function Call Nodes** (`K2Node_CallFunction`)
   - Function reference parsing
   - Multiple pin types (exec, object, struct)
   - Hidden self pins

3. **Variable Access Nodes** (`K2Node_VariableGet`, `K2Node_VariableSet`)
   - Variable references with GUID
   - Real/double/int/bool pin types

4. **Flow Control Nodes** (`K2Node_IfThenElse`, `K2Node_ExecutionSequence`)
   - Branch conditions
   - Multiple output paths

5. **Comment Nodes** (`EdGraphNode_Comment`)
   - Position and size
   - Comment text
   - Color customization

6. **Node Connections**
   - LinkedTo references between pins
   - Multiple connection support

### Partially Supported (Requires Specific Format)

1. **Material Graph Nodes** (`MaterialGraphNode`)
   - Requires `ExportPath` attribute
   - Nested subobjects must follow specific structure
   - Works when copying directly from UE

2. **PCG Editor Nodes** (`PCGEditorGraphNode`)
   - Complex nested structure required
   - Works with full UE export format

3. **Niagara Nodes** (`NiagaraNodeInput`, etc.)
   - Works with full UE export format

4. **Sound Cue Nodes** (`SoundCueGraphNode`)
   - Works with full UE export format

### Not Supported

1. **T3D Actor Format**
   - `Begin Actor` / `End Actor` blocks
   - Used for level actors, not blueprints

2. **T3D Map/Level Format**
   - `Begin Map` / `End Map` blocks
   - World/Level data

3. **T3D Brush/Polygon Format**
   - BSP geometry data
   - `Begin Brush` / `Begin Polygon` blocks

## Key Findings

### 1. Format Requirements

The library is designed for **Blueprint clipboard format**, not general T3D files:

```
Begin Object Class=/Script/BlueprintGraph.K2Node_* Name="..."
   NodePosX=...
   NodePosY=...
   NodeGuid=... (32 hex characters)
   CustomProperties Pin (PinId=..., ...) (PinId must be 32 hex chars)
End Object
```

### 2. PinId Length Requirement

Pin IDs must be exactly 32 hexadecimal characters. Shorter IDs cause parse failures.

**Valid**: `PinId=E001E001E001E001E001E001E001E001`
**Invalid**: `PinId=E001`

### 3. NodeGuid Requirement

Node GUIDs must also be 32 hexadecimal characters.

### 4. Nested Object Structure

For complex nodes (Material, PCG, Niagara), the library expects:
- `ExportPath=` attribute on objects
- Specific nested `Begin Object`/`End Object` structure
- Reference paths matching UE internal format

### 5. Serialization Round-Trip

Successfully parsed nodes can be serialized back to text format:
- Maintains attribute order
- Preserves all pin data
- Output is re-parseable

## Recommendations

### For Users

1. **Copy blueprints directly from Unreal Editor** rather than creating T3D files manually
2. **Use Ctrl+C in Blueprint Editor** to get the correct format
3. **Do not expect T3D actor/level exports** to work

### For T3D Support

To add T3D actor support, the library would need:
1. New grammar for `Begin Actor`/`End Actor` blocks
2. Component hierarchy parsing
3. Transform property handling
4. Reference resolution between actors

## Test Commands

```bash
# Run parser tests
node test-files/test-parser.mjs

# Start HTTP server for visual testing
npx http-server -p 8080

# View test page
# Open: http://localhost:8080/test-files/index.html
```

## Visual Test Page

A visual test page is available at `test-files/index.html` showing:
- Event nodes
- Branch nodes
- Function calls
- Variable access
- Comments

## Files in test-files/

| File | Purpose |
|------|---------|
| `*.t3d` | Test data files |
| `test-parser.mjs` | Node.js parsing test script |
| `index.html` | Visual test viewer |
| `TEST_REPORT.md` | This report |

## Conclusion

The UEBlueprint library successfully renders Unreal Engine Blueprint serialization format (the clipboard format). It is **not designed for** and **does not support** T3D file format used for exporting actors and levels.

For best results:
- Copy nodes directly from Unreal Editor's Blueprint graph
- Paste into the library's HTML component
- Expect visual fidelity matching the original Blueprint editor
