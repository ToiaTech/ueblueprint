# PRD: Complete T3D Blueprint Node Support

## Overview

This document outlines the implementation plan for achieving complete T3D (Text 3D) blueprint node format support in the ueblueprint library. Currently, the library supports approximately 52% of documented K2Node types. This PRD covers the implementation of all missing node types to achieve full compatibility with Unreal Engine 5.7 blueprint text format.

## Background

### Current State
- **62 of 120** node types supported (52% coverage)
- Strong support for: function calls, variables (get/set), flow control, delegates, events
- Weak support for: struct operations (29%), enum nodes (25%), utility nodes (21%)

### Problem Statement
Users copying blueprint nodes from Unreal Engine may encounter unsupported node types, resulting in missing or incorrectly rendered nodes. This limits the library's usefulness for blueprint visualization and editing workflows.

### Goals
1. Achieve 100% coverage of documented K2Node types
2. Maintain backward compatibility with existing functionality
3. Follow established code patterns and architecture
4. Comprehensive test coverage for all new node types

---

## Implementation Scope

### Priority 1: High-Impact Missing Nodes (23 nodes)

These nodes are commonly used and their absence significantly impacts usability.

#### 1.1 Struct Operations (5 nodes)
| Node | Description | Complexity |
|------|-------------|------------|
| `K2Node_BreakStruct` | Decompose struct to individual pins | Medium |
| `K2Node_SetFieldsInStruct` | Modify specific struct fields | Medium |
| `K2Node_StructMemberGet` | Get single struct member | Low |
| `K2Node_StructMemberSet` | Set single struct member | Low |
| `K2Node_InstancedStruct` | Handle instanced struct types | Medium |

**Implementation Notes:**
- Mirror existing `K2Node_MakeStruct` implementation
- Use same dark blue color scheme
- Icon: `SVGIcon.breakStruct` (new) or existing struct icon

#### 1.2 Container Operations (3 nodes)
| Node | Description | Complexity |
|------|-------------|------------|
| `K2Node_GetArrayItem` | Array element access by index | Low |
| `K2Node_MapForEach` | Iterate over map key-value pairs | Medium |
| `K2Node_SetForEach` | Iterate over set elements | Medium |

**Implementation Notes:**
- ForEach nodes have loop body execution pins
- Use existing container color (cyan/teal)

#### 1.3 Variable Nodes (4 nodes)
| Node | Description | Complexity |
|------|-------------|------------|
| `K2Node_LocalVariable` | Function-local variable | Low |
| `K2Node_VariableSetRef` | Set variable by reference | Low |
| `K2Node_TemporaryVariable` | Temporary storage variable | Low |
| `K2Node_SetVariableOnPersistentFrame` | Persistent frame variable | Low |

**Implementation Notes:**
- Extend `VariableAccessNodeTemplate`
- Same styling as existing variable nodes

#### 1.4 Utility Nodes (6 nodes)
| Node | Description | Complexity |
|------|-------------|------------|
| `K2Node_FormatText` | Text formatting with parameters | High |
| `K2Node_MathExpression` | Mathematical expression node | High |
| `K2Node_GetDataTableRow` | DataTable row access | Medium |
| `K2Node_GetClassDefaults` | Get class default values | Low |
| `K2Node_EaseFunction` | Interpolation/easing | Low |
| `K2Node_GenericToText` | Convert any type to text | Low |

**Implementation Notes:**
- `FormatText` has dynamic pins based on format string
- `MathExpression` displays expression text prominently

#### 1.5 Cast/Type Nodes (3 nodes)
| Node | Description | Complexity |
|------|-------------|------------|
| `K2Node_ClassDynamicCast` | Cast class reference | Low |
| `K2Node_CastByteToEnum` | Byte to enum conversion | Low |
| `K2Node_ConvertAsset` | Asset reference conversion | Low |

**Implementation Notes:**
- Mirror existing `K2Node_DynamicCast` implementation

#### 1.6 Object Creation (2 nodes)
| Node | Description | Complexity |
|------|-------------|------------|
| `K2Node_ConstructObjectFromClass` | Construct UObject | Medium |
| `K2Node_AddComponent` | Add component to actor | Medium |

---

### Priority 2: Input System Nodes (8 nodes)

Legacy input system nodes (pre-Enhanced Input).

| Node | Description | Complexity |
|------|-------------|------------|
| `K2Node_InputAction` | Input action event | Low |
| `K2Node_InputActionEvent` | Input action with event type | Low |
| `K2Node_InputAxisEvent` | Axis input event | Low |
| `K2Node_InputKeyEvent` | Key event (pressed/released) | Low |
| `K2Node_InputTouch` | Touch input | Low |
| `K2Node_InputTouchEvent` | Touch event | Low |
| `K2Node_GetInputAxisValue` | Get axis value | Low |
| `K2Node_GetInputVectorAxisValue` | Get vector axis value | Low |

**Implementation Notes:**
- All use red event node styling
- Similar to existing `K2Node_InputKey` implementation

---

### Priority 3: Macro/Tunnel System (4 nodes)

Support for macro instances and collapsed graphs.

| Node | Description | Complexity |
|------|-------------|------------|
| `K2Node_Tunnel` | Macro entry/exit point | Medium |
| `K2Node_TunnelBoundary` | Tunnel boundary marker | Medium |
| `K2Node_Composite` | Collapsed graph container | High |
| `K2Node_DoOnceMultiInput` | Do once with multiple inputs | Low |

**Implementation Notes:**
- `Composite` requires special handling for nested graph display
- Tunnel nodes need custom connection visualization

---

### Priority 4: Enum Nodes (6 nodes)

Complete enum handling support.

| Node | Description | Complexity |
|------|-------------|------------|
| `K2Node_EnumEquality` | Enum equality comparison | Low |
| `K2Node_EnumInequality` | Enum inequality comparison | Low |
| `K2Node_GetEnumeratorName` | Get enum value name | Low |
| `K2Node_GetEnumeratorNameAsString` | Enum name as string | Low |
| `K2Node_GetNumEnumEntries` | Count enum values | Low |
| `K2Node_BitmaskLiteral` | Bitmask/flags literal | Medium |

**Implementation Notes:**
- Use existing enum styling (purple)
- `BitmaskLiteral` needs multi-select UI

---

### Priority 5: Function/Async Nodes (8 nodes)

Advanced function calling patterns.

| Node | Description | Complexity |
|------|-------------|------------|
| `K2Node_CallFunctionOnMember` | Call on specific member | Low |
| `K2Node_CallParentFunction` | Call parent implementation | Low |
| `K2Node_CallDataTableFunction` | DataTable function | Low |
| `K2Node_CallMaterialParameterCollectionFunction` | Material param function | Low |
| `K2Node_LoadAsset` | Async asset loading | Medium |
| `K2Node_Copy` | Value copy | Low |
| `K2Node_AssignmentStatement` | Assignment statement | Low |
| `K2Node_PureAssignmentStatement` | Pure assignment | Low |

---

### Priority 6: Special/Plugin Nodes (6 nodes)

Less common or plugin-specific nodes.

| Node | Description | Complexity |
|------|-------------|------------|
| `K2Node_GetSubsystem` | Get subsystem reference | Low |
| `K2Node_AddComponentByClass` | Add component by class | Low |
| `K2Node_GenericCreateObject` | Generic object creation | Low |
| `K2Node_MakeVariable` | Make variable node | Low |
| `K2Node_DeadClass` | Placeholder for removed class | Low |
| `K2Node_GeneratedBoundEvent` | Auto-generated bound event | Low |

---

## Technical Design

### Architecture

The implementation follows the established patterns in the codebase:

```
┌─────────────────────────────────────────────────────────────┐
│                    Configuration.js                          │
│  • Register node path: paths.newNode = "/Script/..."         │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    nodeTemplate.js                           │
│  • Map node class to template: case p.newNode: return ...    │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│              NodeTemplate (or subclass)                      │
│  • render() - HTML structure                                 │
│  • setupPins() - Pin placement                               │
│  • createPinElements() - Pin creation                        │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                 nodeColor.js / nodeIcon.js                   │
│  • Define visual styling                                     │
└─────────────────────────────────────────────────────────────┘
```

### Implementation Steps Per Node Type

1. **Register path in `Configuration.js`**
   ```javascript
   static paths = {
       breakStruct: "/Script/BlueprintGraph.K2Node_BreakStruct",
   }
   ```

2. **Add template selection in `nodeTemplate.js`** (if custom template needed)
   ```javascript
   case p.breakStruct:
       return BreakStructNodeTemplate
   ```

3. **Create custom template** (if needed)
   ```javascript
   // js/template/node/BreakStructNodeTemplate.js
   export default class BreakStructNodeTemplate extends NodeTemplate { ... }
   ```

4. **Add color in `nodeColor.js`**
   ```javascript
   case p.breakStruct:
       return Configuration.nodeColors.darkBlue
   ```

5. **Add icon in `nodeIcon.js`**
   ```javascript
   case p.breakStruct:
       return SVGIcon.breakStruct
   ```

6. **Add tests**
   ```javascript
   // tests/nodeBreakStruct.spec.js
   testNode({ name: "Break Struct", value: `...`, ... })
   ```

### New Files Required

| File | Purpose |
|------|---------|
| `js/template/node/BreakStructNodeTemplate.js` | Break struct template (if different from base) |
| `js/template/node/FormatTextNodeTemplate.js` | Format text with dynamic pins |
| `js/template/node/MathExpressionNodeTemplate.js` | Expression display |
| `js/template/node/CompositeNodeTemplate.js` | Collapsed graph container |
| `js/template/node/TunnelNodeTemplate.js` | Macro entry/exit |
| `tests/node*.spec.js` | 58 new test files |

### SVG Icons Required

| Icon | Used By |
|------|---------|
| `breakStruct` | K2Node_BreakStruct |
| `setFields` | K2Node_SetFieldsInStruct |
| `forEach` | K2Node_MapForEach, K2Node_SetForEach |
| `bitmask` | K2Node_BitmaskLiteral |
| `tunnel` | K2Node_Tunnel, K2Node_TunnelBoundary |
| `collapse` | K2Node_Composite |

---

## Testing Strategy

### Unit Tests
- Each node type gets a dedicated test file
- Test cases cover:
  - Basic parsing and rendering
  - Pin count and names
  - Node color and icon
  - Special properties (variadic, delegate, development-only)

### Integration Tests
- Test node connections (LinkedTo parsing)
- Test split struct pins (SubPins/ParentPin)
- Test container types (Array, Set, Map pins)

### Visual Tests
- Screenshot comparisons for complex node layouts
- Verify styling matches UE editor appearance

---

## Rollout Plan

### Phase 1: Foundation (Priority 1 nodes)
- Implement 23 high-impact nodes
- Focus on struct, container, and utility nodes
- Target: +23 nodes (85 total, 71% coverage)

### Phase 2: Input System (Priority 2 nodes)
- Complete legacy input node support
- Target: +8 nodes (93 total, 78% coverage)

### Phase 3: Advanced Features (Priority 3-4 nodes)
- Macro/tunnel system
- Complete enum support
- Target: +10 nodes (103 total, 86% coverage)

### Phase 4: Full Coverage (Priority 5-6 nodes)
- Function variants
- Plugin/special nodes
- Target: +14 nodes (117 total, 98% coverage)

### Phase 5: Polish
- Abstract base classes (handled generically)
- Edge cases and legacy formats
- Target: 100% coverage

---

## Success Metrics

| Metric | Current | Target |
|--------|---------|--------|
| Node type coverage | 52% | 100% |
| Test coverage | ~60 tests | 120+ tests |
| Visual test coverage | Partial | Complete |

---

## Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Complex nodes (MathExpression, Composite) | High | Prioritize simpler nodes first, iterate on complex ones |
| Missing sample T3D data | Medium | Generate samples from UE editor |
| Plugin-specific nodes | Low | Mark as optional, document requirements |
| Breaking existing functionality | High | Comprehensive regression testing |

---

## Appendix: Complete Node Type Checklist

### Currently Supported (62 nodes)
- [x] K2Node_CallFunction
- [x] K2Node_CallArrayFunction
- [x] K2Node_CallDelegate
- [x] K2Node_CommutativeAssociativeBinaryOperator
- [x] K2Node_Message
- [x] K2Node_VariableGet
- [x] K2Node_VariableSet
- [x] K2Node_Self
- [x] K2Node_Literal
- [x] K2Node_MakeStruct
- [x] K2Node_MakeArray
- [x] K2Node_MakeSet
- [x] K2Node_MakeMap
- [x] K2Node_IfThenElse
- [x] K2Node_ExecutionSequence
- [x] K2Node_MultiGate
- [x] K2Node_Select
- [x] K2Node_SwitchEnum
- [x] K2Node_SwitchInteger
- [x] K2Node_SwitchName
- [x] K2Node_SwitchString
- [x] K2Node_Event
- [x] K2Node_CustomEvent
- [x] K2Node_ActorBoundEvent
- [x] K2Node_InputKey
- [x] K2Node_InputAxisKeyEvent
- [x] K2Node_InputVectorAxisEvent
- [x] K2Node_FunctionEntry
- [x] K2Node_FunctionResult
- [x] K2Node_MacroInstance
- [x] K2Node_AddDelegate
- [x] K2Node_RemoveDelegate
- [x] K2Node_ClearDelegate
- [x] K2Node_AssignDelegate
- [x] K2Node_CreateDelegate
- [x] K2Node_DynamicCast
- [x] K2Node_SpawnActorFromClass
- [x] K2Node_EnumLiteral
- [x] K2Node_ForEachElementInEnum
- [x] K2Node_AsyncAction
- [x] K2Node_Knot
- [x] K2Node_Timeline
- [x] K2Node_PromotableOperator
- [x] K2Node_GetInputAxisKeyValue
- ... and more

### To Be Implemented (58 nodes)
- [ ] K2Node_BreakStruct
- [ ] K2Node_SetFieldsInStruct
- [ ] K2Node_StructMemberGet
- [ ] K2Node_StructMemberSet
- [ ] K2Node_InstancedStruct
- [ ] K2Node_GetArrayItem
- [ ] K2Node_MapForEach
- [ ] K2Node_SetForEach
- [ ] K2Node_LocalVariable
- [ ] K2Node_VariableSetRef
- [ ] K2Node_TemporaryVariable
- [ ] K2Node_SetVariableOnPersistentFrame
- [ ] K2Node_FormatText
- [ ] K2Node_MathExpression
- [ ] K2Node_GetDataTableRow
- [ ] K2Node_GetClassDefaults
- [ ] K2Node_EaseFunction
- [ ] K2Node_GenericToText
- [ ] K2Node_ClassDynamicCast
- [ ] K2Node_CastByteToEnum
- [ ] K2Node_ConvertAsset
- [ ] K2Node_ConstructObjectFromClass
- [ ] K2Node_AddComponent
- [ ] K2Node_InputAction
- [ ] K2Node_InputActionEvent
- [ ] K2Node_InputAxisEvent
- [ ] K2Node_InputKeyEvent
- [ ] K2Node_InputTouch
- [ ] K2Node_InputTouchEvent
- [ ] K2Node_GetInputAxisValue
- [ ] K2Node_GetInputVectorAxisValue
- [ ] K2Node_Tunnel
- [ ] K2Node_TunnelBoundary
- [ ] K2Node_Composite
- [ ] K2Node_DoOnceMultiInput
- [ ] K2Node_EnumEquality
- [ ] K2Node_EnumInequality
- [ ] K2Node_GetEnumeratorName
- [ ] K2Node_GetEnumeratorNameAsString
- [ ] K2Node_GetNumEnumEntries
- [ ] K2Node_BitmaskLiteral
- [ ] K2Node_CallFunctionOnMember
- [ ] K2Node_CallParentFunction
- [ ] K2Node_CallDataTableFunction
- [ ] K2Node_CallMaterialParameterCollectionFunction
- [ ] K2Node_LoadAsset
- [ ] K2Node_Copy
- [ ] K2Node_AssignmentStatement
- [ ] K2Node_PureAssignmentStatement
- [ ] K2Node_GetSubsystem
- [ ] K2Node_AddComponentByClass
- [ ] K2Node_GenericCreateObject
- [ ] K2Node_MakeVariable
- [ ] K2Node_DeadClass
- [ ] K2Node_GeneratedBoundEvent
- [ ] K2Node_ComponentBoundEvent
- [ ] K2Node_DelegateSet (legacy)
- [ ] K2Node_SpawnActor (legacy)

---

*Document Version: 1.0*
*Created: 2026-01-17*
*Author: Claude*
