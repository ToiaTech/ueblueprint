# T3D Implementation Tasks

Detailed implementation tasks for complete T3D node support.

## Phase 1: High-Impact Nodes (23 nodes)

### Phase 1.1: Struct Operation Nodes

**Files to modify:**
- `js/Configuration.js` - Add 5 path entries
- `js/decoding/nodeTemplate.js` - Add template selection
- `js/decoding/nodeColor.js` - Add color mappings
- `js/decoding/nodeIcon.js` - Add icon mappings

**K2Node_BreakStruct**
```javascript
// Configuration.js
breakStruct: "/Script/BlueprintGraph.K2Node_BreakStruct"

// nodeColor.js - same as MakeStruct
case p.breakStruct:
    return Configuration.nodeColors.darkBlue

// nodeIcon.js - use breakStruct icon (inverted MakeStruct)
case p.breakStruct:
    return SVGIcon.breakStruct
```

Sample T3D:
```
Begin Object Class=/Script/BlueprintGraph.K2Node_BreakStruct Name="K2Node_BreakStruct_0"
    StructType=/Script/CoreUObject.ScriptStruct'"/Script/CoreUObject.Vector"'
    bMadeAfterOverridePinRemoval=True
    NodePosX=320
    NodePosY=160
    CustomProperties Pin (PinName="Vector",Direction="EGPD_Input",PinType.PinCategory="struct",...)
    CustomProperties Pin (PinName="X",Direction="EGPD_Output",PinType.PinCategory="real",...)
    CustomProperties Pin (PinName="Y",Direction="EGPD_Output",PinType.PinCategory="real",...)
    CustomProperties Pin (PinName="Z",Direction="EGPD_Output",PinType.PinCategory="real",...)
End Object
```

Test file: `tests/nodeBreakStruct.spec.js`

---

**K2Node_SetFieldsInStruct**
```javascript
setFieldsInStruct: "/Script/BlueprintGraph.K2Node_SetFieldsInStruct"
```

Similar to BreakStruct but has exec pins and both input struct + individual field inputs.

---

**K2Node_StructMemberGet / K2Node_StructMemberSet**
```javascript
structMemberGet: "/Script/BlueprintGraph.K2Node_StructMemberGet"
structMemberSet: "/Script/BlueprintGraph.K2Node_StructMemberSet"
```

Single field access - uses `MemberName` property to specify which field.

---

**K2Node_InstancedStruct**
```javascript
instancedStruct: "/Script/BlueprintGraph.K2Node_InstancedStruct"
```

Handles FInstancedStruct type with runtime struct type selection.

---

### Phase 1.2: Container Operation Nodes

**K2Node_GetArrayItem**
```javascript
// Configuration.js
getArrayItem: "/Script/BlueprintGraph.K2Node_GetArrayItem"

// Simple pure node - use base NodeTemplate
// Color: default blue (pure function)
```

Sample T3D:
```
Begin Object Class=/Script/BlueprintGraph.K2Node_GetArrayItem Name="K2Node_GetArrayItem_0"
    bIsPureFunc=True
    NodePosX=0
    NodePosY=0
    CustomProperties Pin (PinName="Array",PinType.PinCategory="wildcard",PinType.ContainerType=Array,...)
    CustomProperties Pin (PinName="Index",PinType.PinCategory="int",...)
    CustomProperties Pin (PinName="Item",Direction="EGPD_Output",PinType.PinCategory="wildcard",...)
End Object
```

---

**K2Node_MapForEach / K2Node_SetForEach**
```javascript
mapForEach: "/Script/BlueprintGraph.K2Node_MapForEach"
setForEach: "/Script/BlueprintGraph.K2Node_SetForEach"
```

Loop nodes with:
- Exec input
- Loop body exec output
- Completed exec output
- Element output (+ key output for Map)
- Break input exec

---

### Phase 1.3: Variable Nodes

**K2Node_LocalVariable**
```javascript
localVariable: "/Script/BlueprintGraph.K2Node_LocalVariable"
```

Uses `VariableReference` with `LocalVariableType` property.
Style: Same as VariableGet/Set (use `VariableAccessNodeTemplate`)

---

**K2Node_VariableSetRef**
```javascript
variableSetRef: "/Script/BlueprintGraph.K2Node_VariableSetRef"
```

Pass-by-reference variable setting. Style: Same as VariableSet.

---

**K2Node_TemporaryVariable**
```javascript
temporaryVariable: "/Script/BlueprintGraph.K2Node_TemporaryVariable"
```

Has `VariableType` and `bIsPersistent` properties.

---

**K2Node_SetVariableOnPersistentFrame**
```javascript
setVariableOnPersistentFrame: "/Script/BlueprintGraph.K2Node_SetVariableOnPersistentFrame"
```

Used for latent actions. Style: Same as VariableSet.

---

### Phase 1.4: Utility Nodes

**K2Node_FormatText** (Complex - needs custom template)
```javascript
formatText: "/Script/BlueprintGraph.K2Node_FormatText"
```

- Has dynamic pins based on format string placeholders `{0}`, `{Name}`, etc.
- `PinNames` array property lists the placeholder names
- Needs `FormatTextNodeTemplate` class

Sample T3D:
```
Begin Object Class=/Script/BlueprintGraph.K2Node_FormatText Name="K2Node_FormatText_0"
    PinNames=("PlayerName","Score")
    NodePosX=0
    NodePosY=0
    CustomProperties Pin (PinName="Format",PinType.PinCategory="text",DefaultValue="Player {PlayerName} scored {Score}",...)
    CustomProperties Pin (PinName="PlayerName",PinType.PinCategory="wildcard",...)
    CustomProperties Pin (PinName="Score",PinType.PinCategory="wildcard",...)
    CustomProperties Pin (PinName="Result",Direction="EGPD_Output",PinType.PinCategory="text",...)
End Object
```

---

**K2Node_MathExpression** (Complex - needs custom template)
```javascript
mathExpression: "/Script/BlueprintGraph.K2Node_MathExpression"
```

- `Expression` property contains the math expression string
- Expression displayed prominently in node title area
- Needs `MathExpressionNodeTemplate` class

Sample T3D:
```
Begin Object Class=/Script/BlueprintGraph.K2Node_MathExpression Name="K2Node_MathExpression_0"
    Expression="(A + B) * C"
    NodePosX=0
    NodePosY=0
    CustomProperties Pin (PinName="A",PinType.PinCategory="real",...)
    CustomProperties Pin (PinName="B",PinType.PinCategory="real",...)
    CustomProperties Pin (PinName="C",PinType.PinCategory="real",...)
    CustomProperties Pin (PinName="ReturnValue",Direction="EGPD_Output",PinType.PinCategory="real",...)
End Object
```

---

**K2Node_GetDataTableRow**
```javascript
getDataTableRow: "/Script/BlueprintGraph.K2Node_GetDataTableRow"
```

DataTable access node. Standard layout.

---

**K2Node_GetClassDefaults**
```javascript
getClassDefaults: "/Script/BlueprintGraph.K2Node_GetClassDefaults"
```

Uses `ClassType` property. Pure function style.

---

**K2Node_EaseFunction**
```javascript
easeFunction: "/Script/BlueprintGraph.K2Node_EaseFunction"
```

Uses `EaseFunctionName` property.

---

**K2Node_GenericToText**
```javascript
genericToText: "/Script/BlueprintGraph.K2Node_GenericToText"
```

Simple conversion node. Default style.

---

### Phase 1.5: Cast/Type Nodes

**K2Node_ClassDynamicCast**
```javascript
classDynamicCast: "/Script/BlueprintGraph.K2Node_ClassDynamicCast"
```

Mirror `K2Node_DynamicCast` implementation. Uses `TargetType`.

---

**K2Node_CastByteToEnum**
```javascript
castByteToEnum: "/Script/BlueprintGraph.K2Node_CastByteToEnum"
```

Uses `Enum` property for target enum type.

---

**K2Node_ConvertAsset**
```javascript
convertAsset: "/Script/BlueprintGraph.K2Node_ConvertAsset"
```

Asset reference conversion. Simple pure node.

---

### Phase 1.6: Object Creation Nodes

**K2Node_ConstructObjectFromClass**
```javascript
constructObjectFromClass: "/Script/BlueprintGraph.K2Node_ConstructObjectFromClass"
```

Uses `ClassType`. Similar to SpawnActorFromClass.
Color: Blue (function node)

---

**K2Node_AddComponent**
```javascript
addComponent: "/Script/BlueprintGraph.K2Node_AddComponent"
```

Uses `ComponentClass` and `ComponentTemplate` properties.

---

## Phase 2: Input System Nodes (8 nodes)

All input nodes use:
- Color: Red (event nodes)
- Icon: Event or Input icon
- Template: `EventNodeTemplate` or base `NodeTemplate`

```javascript
// Configuration.js additions
inputAction: "/Script/BlueprintGraph.K2Node_InputAction"
inputActionEvent: "/Script/BlueprintGraph.K2Node_InputActionEvent"
inputAxisEvent: "/Script/BlueprintGraph.K2Node_InputAxisEvent"
inputKeyEvent: "/Script/BlueprintGraph.K2Node_InputKeyEvent"
inputTouch: "/Script/BlueprintGraph.K2Node_InputTouch"
inputTouchEvent: "/Script/BlueprintGraph.K2Node_InputTouchEvent"
getInputAxisValue: "/Script/BlueprintGraph.K2Node_GetInputAxisValue"
getInputVectorAxisValue: "/Script/BlueprintGraph.K2Node_GetInputVectorAxisValue"
```

Key properties:
- `InputActionName` - Action name
- `InputAxisName` - Axis name
- `InputKey` - Key reference
- `InputKeyEvent` - Pressed/Released

---

## Phase 3: Macro/Tunnel Nodes (4 nodes)

**K2Node_Tunnel** (Medium complexity)
```javascript
tunnel: "/Script/BlueprintGraph.K2Node_Tunnel"
```

Properties:
- `bCanHaveInputs`, `bCanHaveOutputs`
- `OutputSourceNode`, `InputSinkNode` (references to paired tunnel)

May need custom template for visual distinction.

---

**K2Node_TunnelBoundary**
```javascript
tunnelBoundary: "/Script/BlueprintGraph.K2Node_TunnelBoundary"
```

Properties:
- `BaseName`
- `TunnelBoundaryType` (Entry/Exit)

---

**K2Node_Composite** (High complexity)
```javascript
composite: "/Script/BlueprintGraph.K2Node_Composite"
```

Properties:
- `BoundGraph` - Reference to collapsed graph

Needs `CompositeNodeTemplate` with expand/collapse UI.

---

**K2Node_DoOnceMultiInput**
```javascript
doOnceMultiInput: "/Script/BlueprintGraph.K2Node_DoOnceMultiInput"
```

Properties:
- `NumAdditionalInputs`

Variadic exec inputs. Color: Gray (flow control).

---

## Phase 4: Enum Nodes (6 nodes)

```javascript
// Configuration.js additions
enumEquality: "/Script/BlueprintGraph.K2Node_EnumEquality"
enumInequality: "/Script/BlueprintGraph.K2Node_EnumInequality"
getEnumeratorName: "/Script/BlueprintGraph.K2Node_GetEnumeratorName"
getEnumeratorNameAsString: "/Script/BlueprintGraph.K2Node_GetEnumeratorNameAsString"
getNumEnumEntries: "/Script/BlueprintGraph.K2Node_GetNumEnumEntries"
bitmaskLiteral: "/Script/BlueprintGraph.K2Node_BitmaskLiteral"
```

All use:
- Color: Purple (enum style)
- `Enum` or `BitflagsEnum` property for type reference

**K2Node_BitmaskLiteral** needs special handling for multi-flag selection UI.

---

## Phase 5: Function/Async Nodes (8 nodes)

```javascript
// Configuration.js additions
callFunctionOnMember: "/Script/BlueprintGraph.K2Node_CallFunctionOnMember"
callParentFunction: "/Script/BlueprintGraph.K2Node_CallParentFunction"
callDataTableFunction: "/Script/BlueprintGraph.K2Node_CallDataTableFunction"
callMaterialParameterCollectionFunction: "/Script/BlueprintGraph.K2Node_CallMaterialParameterCollectionFunction"
loadAsset: "/Script/BlueprintGraph.K2Node_LoadAsset"
copy: "/Script/BlueprintGraph.K2Node_Copy"
assignmentStatement: "/Script/BlueprintGraph.K2Node_AssignmentStatement"
pureAssignmentStatement: "/Script/BlueprintGraph.K2Node_PureAssignmentStatement"
```

Most use standard `FunctionReference` and follow base `NodeTemplate`.

**K2Node_CallFunctionOnMember** also has `MemberVariableToCallOn` property.

**K2Node_LoadAsset** is latent/async - has multiple exec outputs (Success, Failure).

---

## Phase 6: Special/Plugin Nodes (9 nodes)

```javascript
// Configuration.js additions
getSubsystem: "/Script/BlueprintGraph.K2Node_GetSubsystem"
addComponentByClass: "/Script/BlueprintGraph.K2Node_AddComponentByClass"
genericCreateObject: "/Script/BlueprintGraph.K2Node_GenericCreateObject"
makeVariable: "/Script/BlueprintGraph.K2Node_MakeVariable"
deadClass: "/Script/BlueprintGraph.K2Node_DeadClass"
generatedBoundEvent: "/Script/BlueprintGraph.K2Node_GeneratedBoundEvent"
componentBoundEvent: "/Script/BlueprintGraph.K2Node_ComponentBoundEvent"
delegateSet: "/Script/BlueprintGraph.K2Node_DelegateSet"  // legacy
spawnActor: "/Script/BlueprintGraph.K2Node_SpawnActor"    // legacy
```

**K2Node_GetSubsystem** uses `CustomClass` property.

**K2Node_DeadClass** is a placeholder for removed classes - display error styling.

---

## Implementation Checklist Per Node

For each node type:

- [ ] Add path to `Configuration.js`
- [ ] Add template selection to `nodeTemplate.js` (if custom)
- [ ] Add color to `nodeColor.js`
- [ ] Add icon to `nodeIcon.js`
- [ ] Create custom template class (if needed)
- [ ] Add entity properties to `ObjectEntity.js` (if new properties)
- [ ] Create test file with sample T3D data
- [ ] Verify rendering matches UE editor

---

## SVG Icons to Create

Create in `js/SVGIcon.js`:

```javascript
static breakStruct = svg`<path d="..."/>` // Inverted makeStruct
static setFields = svg`<path d="..."/>`   // Struct with arrow
static forEach = svg`<path d="..."/>`     // Loop arrow
static bitmask = svg`<path d="..."/>`     // Binary flags
static tunnel = svg`<path d="..."/>`      // Tunnel entry/exit
static collapse = svg`<path d="..."/>`    // Collapsed graph
```

---

## Test File Template

```javascript
// tests/nodeBreakStruct.spec.js
import Configuration from "../js/Configuration.js"
import SVGIcon from "../js/SVGIcon.js"
import { testNode } from "./fixtures/test.js"

testNode({
    name: "Break Struct - Vector",
    value: String.raw`
Begin Object Class=/Script/BlueprintGraph.K2Node_BreakStruct Name="K2Node_BreakStruct_0"
    StructType=/Script/CoreUObject.ScriptStruct'"/Script/CoreUObject.Vector"'
    bMadeAfterOverridePinRemoval=True
    NodePosX=320
    NodePosY=160
    NodeGuid=AAAA0000BBBB1111CCCC2222DDDD3333
    CustomProperties Pin (PinId=1111,PinName="Vector",PinType.PinCategory="struct",PinType.PinSubCategoryObject=/Script/CoreUObject.ScriptStruct'"/Script/CoreUObject.Vector"',Direction="EGPD_Input",...)
    CustomProperties Pin (PinId=2222,PinName="X",Direction="EGPD_Output",PinType.PinCategory="real",PinType.PinSubCategory="double",...)
    CustomProperties Pin (PinId=3333,PinName="Y",Direction="EGPD_Output",PinType.PinCategory="real",PinType.PinSubCategory="double",...)
    CustomProperties Pin (PinId=4444,PinName="Z",Direction="EGPD_Output",PinType.PinCategory="real",PinType.PinSubCategory="double",...)
End Object
    `,
    pins: 4,
    color: Configuration.nodeColors.darkBlue,
    icon: SVGIcon.breakStruct,
    pinNames: ["Vector", "X", "Y", "Z"],
})
```

---

## Estimated Effort

| Phase | Nodes | Complexity | Tests |
|-------|-------|------------|-------|
| 1.1 Struct | 5 | Medium | 5-10 |
| 1.2 Container | 3 | Medium | 3-6 |
| 1.3 Variable | 4 | Low | 4-8 |
| 1.4 Utility | 6 | High | 6-12 |
| 1.5 Cast | 3 | Low | 3-6 |
| 1.6 Object | 2 | Medium | 2-4 |
| 2 Input | 8 | Low | 8-16 |
| 3 Macro | 4 | High | 4-8 |
| 4 Enum | 6 | Low-Med | 6-12 |
| 5 Function | 8 | Low | 8-16 |
| 6 Special | 9 | Low | 9-18 |
| **Total** | **58** | | **58-116** |

---

*Document Version: 1.0*
