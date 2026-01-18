import Configuration from "../Configuration.js"
import SVGIcon from "../SVGIcon.js"
import nodeTitle from "./nodeTitle.js"

const p = Configuration.paths

/** @param {ObjectEntity} entity */
export default function nodeIcon(entity) {
    if (entity.isMaterial() || entity.isPcg() || entity.isSoundCue() || entity.isNiagara()) {
        return null
    }
    switch (entity.getType()) {
        case p.addDelegate:
        case p.asyncAction:
        case p.callDelegate:
        case p.clearDelegate:
        case p.createDelegate:
        case p.functionEntry:
        case p.functionResult:
        case p.removeDelegate:
            return SVGIcon.node
        case p.customEvent: return SVGIcon.event
        case p.doN: return SVGIcon.doN
        case p.doOnce: return SVGIcon.doOnce
        case p.dynamicCast:
        case p.classDynamicCast:
        case p.castByteToEnum:
        case p.convertAsset:
            return SVGIcon.cast
        case p.enumLiteral:
        case p.enumEquality:
        case p.enumInequality:
        case p.getEnumeratorName:
        case p.getEnumeratorNameAsString:
        case p.getNumEnumEntries:
        case p.bitmaskLiteral:
            return SVGIcon.enum
        case p.event:
        case p.inputAction:
        case p.inputActionEvent:
        case p.inputAxisEvent:
        case p.inputKeyEvent:
        case p.inputTouch:
        case p.inputTouchEvent:
        case p.generatedBoundEvent:
            return SVGIcon.event
        case p.executionSequence:
        case p.multiGate:
            return SVGIcon.sequence
        case p.flipflop:
            return SVGIcon.flipflop
        case p.forEachElementInEnum:
        case p.forLoop:
        case p.forLoopWithBreak:
        case p.whileLoop:
            return SVGIcon.loop
        case p.forEachLoop:
        case p.forEachLoopWithBreak:
            return SVGIcon.forEachLoop
        case p.ifThenElse: return SVGIcon.branchNode
        case p.isValid: return SVGIcon.questionMark
        case p.makeArray: return SVGIcon.makeArray
        case p.makeMap: return SVGIcon.makeMap
        case p.makeSet: return SVGIcon.makeSet
        case p.makeStruct:
        case p.setFieldsInStruct:
        case p.structMemberSet:
        case p.instancedStruct:
            return SVGIcon.makeStruct
        case p.breakStruct:
        case p.structMemberGet:
            return SVGIcon.breakStruct
        case p.getArrayItem:
            return SVGIcon.makeArray
        case p.mapForEach:
        case p.setForEach:
            return SVGIcon.forEachLoop
        case p.metasoundEditorGraphExternalNode: return SVGIcon.metasoundFunction
        case p.select: return SVGIcon.select
        case p.spawnActorFromClass:
        case p.spawnActor:
        case p.constructObjectFromClass:
        case p.genericCreateObject:
            return SVGIcon.spawnActor
        case p.timeline: return SVGIcon.timer
        case p.doOnceMultiInput: return SVGIcon.doOnce
        case p.tunnel:
        case p.tunnelBoundary:
        case p.composite:
            return SVGIcon.macro
        case p.loadAsset: return SVGIcon.timer
        case p.delegateSet:
            return SVGIcon.node
    }
    if (entity.switchTarget()) {
        return SVGIcon.switch
    }
    if (nodeTitle(entity).startsWith("Break")) {
        return SVGIcon.breakStruct
    }
    if (entity.getClass() === p.macro) {
        return SVGIcon.macro
    }
    const hidValue = entity.getHIDAttribute()?.toString()
    if (hidValue) {
        if (hidValue.includes("Mouse")) {
            return SVGIcon.mouse
        } else if (hidValue.includes("Gamepad_Special")) {
            return SVGIcon.keyboard // It is called Touchpad in UE
        } else if (hidValue.includes("Gamepad") || hidValue.includes("Steam")) {
            return SVGIcon.gamepad
        } else if (hidValue.includes("Touch")) {
            return SVGIcon.touchpad
        } else {
            return SVGIcon.keyboard
        }
    }
    if (entity.getDelegatePin()) {
        return SVGIcon.event
    }
    if (entity.ObjectRef?.type === p.ambientSound) {
        return SVGIcon.sound
    }
    return SVGIcon.functionSymbol
}
