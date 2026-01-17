/**
 * Test script for parsing T3D and Blueprint text files
 * Run with: node test-files/test-parser.mjs
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.dirname(__dirname)

// Initialize the serializer factory (required before parsing)
const initializeSerializerFactory = (await import(path.join(projectRoot, 'js/serialization/initializeSerializerFactory.js'))).default
initializeSerializerFactory()

// Dynamically import the library modules
const ObjectEntity = (await import(path.join(projectRoot, 'js/entity/ObjectEntity.js'))).default
const BlueprintEntity = (await import(path.join(projectRoot, 'js/entity/BlueprintEntity.js'))).default

// Test results storage
const results = {
    passed: [],
    failed: [],
    unsupportedFeatures: new Set()
}

/**
 * Test parsing a file
 */
async function testParseFile(filePath) {
    const fileName = path.basename(filePath)
    console.log(`\n${'='.repeat(60)}`)
    console.log(`Testing: ${fileName}`)
    console.log('='.repeat(60))

    try {
        const content = fs.readFileSync(filePath, 'utf8')
        console.log('\n--- Input Content (first 500 chars) ---')
        console.log(content.substring(0, 500) + (content.length > 500 ? '...' : ''))

        // Attempt to parse
        console.log('\n--- Parsing Result ---')

        // Try parsing with ObjectEntity grammar (for Begin Object format)
        const parseResult = ObjectEntity.grammarMultipleObjects.parse(content)

        // Debug: Show parse result structure
        console.log(`Parse result type: ${typeof parseResult}, isArray: ${Array.isArray(parseResult)}`)
        console.log(`Parse result keys: ${parseResult ? Object.keys(parseResult).join(', ') : 'null'}`)
        console.log(`Status: ${parseResult?.status}, Position: ${parseResult?.position}`)

        // Check if parseResult is actually an array of successfully parsed objects
        const isSuccess = Array.isArray(parseResult) || (parseResult?.status === true)
        const parsedObjects = Array.isArray(parseResult) ? parseResult : (isSuccess ? parseResult.value : null)

        if (parsedObjects && parsedObjects.length > 0) {
            console.log(`SUCCESS: Parsed ${parsedObjects.length} object(s)`)

            // Analyze each parsed object
            parsedObjects.forEach((obj, idx) => {
                console.log(`\n  Object ${idx + 1}:`)
                console.log(`    Class: ${obj.getClass() || 'Unknown'}`)
                console.log(`    Name: ${obj.Name?.toString() || 'Unknown'}`)
                console.log(`    Type: ${obj.getType() || 'Unknown'}`)
                console.log(`    Position: (${obj.getNodePosX()}, ${obj.getNodePosY()})`)

                // Get pins
                const pins = obj.getCustomproperties?.() || []
                console.log(`    Pins: ${pins.length}`)
                if (pins.length > 0) {
                    pins.slice(0, 3).forEach(pin => {
                        console.log(`      - ${pin.PinName?.toString() || 'unnamed'} (${pin.PinType?.PinCategory?.toString() || 'unknown type'})`)
                    })
                    if (pins.length > 3) {
                        console.log(`      ... and ${pins.length - 3} more`)
                    }
                }

                // Check for subobjects
                const subobjects = obj.getSubobjects?.() || []
                if (subobjects.length > 0) {
                    console.log(`    Subobjects: ${subobjects.length}`)
                }
            })

            // Test serialization round-trip
            console.log('\n--- Serialization Test ---')
            try {
                const serialized = parsedObjects.map(obj => obj.serialize()).join('\n')
                console.log('Serialization: SUCCESS')
                console.log(`Output length: ${serialized.length} chars`)

                // Show first 300 chars of serialized output
                console.log('\nSerialized (first 300 chars):')
                console.log(serialized.substring(0, 300) + (serialized.length > 300 ? '...' : ''))
            } catch (serErr) {
                console.log(`Serialization: FAILED - ${serErr.message}`)
            }

            results.passed.push({ file: fileName, objects: parsedObjects.length })
        } else {
            console.log(`FAILED: Parse error at position ${parseResult.position}`)
            console.log(`Error: ${parseResult.toString()}`)

            // Check if it's an Actor format (Begin Actor) which is not supported
            if (content.includes('Begin Actor')) {
                results.unsupportedFeatures.add('T3D Actor format (Begin Actor...End Actor)')
                console.log('\nNote: This file uses the T3D Actor format which is not supported.')
                console.log('The library only supports Blueprint Object format (Begin Object...End Object).')
            }

            results.failed.push({ file: fileName, error: parseResult.toString() })
        }

    } catch (err) {
        const errorMsg = err?.message || String(err)
        console.log(`ERROR: ${errorMsg}`)
        if (err?.stack) console.log(err.stack)
        results.failed.push({ file: fileName, error: errorMsg })
    }
}

/**
 * Analyze T3D features used in a file
 */
function analyzeT3DFeatures(content) {
    const features = []

    // Check for various T3D features
    if (content.includes('Begin Actor')) features.push('Actor definition')
    if (content.includes('Begin Object')) features.push('Object definition')
    if (content.includes('Begin Map')) features.push('Map/Level definition')
    if (content.includes('Begin Brush')) features.push('Brush geometry')
    if (content.includes('Begin Polygon')) features.push('Polygon definition')
    if (content.includes('CustomProperties Pin')) features.push('Blueprint pins')
    if (content.match(/RelativeLocation|RelativeRotation|RelativeScale3D/)) features.push('Transform properties')
    if (content.includes('StaticMesh=')) features.push('Static mesh reference')
    if (content.includes('SkeletalMesh=')) features.push('Skeletal mesh reference')
    if (content.includes('MaterialExpression')) features.push('Material expressions')
    if (content.includes('PCGNode')) features.push('PCG nodes')
    if (content.includes('Niagara')) features.push('Niagara nodes')
    if (content.includes('SoundNode')) features.push('Sound cue nodes')
    if (content.includes('LinkedTo=')) features.push('Node connections')

    return features
}

// Main execution
console.log('UEBlueprint T3D/Blueprint Parser Test')
console.log('=====================================\n')

// Get all .t3d files in the test-files directory
const testFilesDir = __dirname
const t3dFiles = fs.readdirSync(testFilesDir)
    .filter(f => f.endsWith('.t3d'))
    .map(f => path.join(testFilesDir, f))

console.log(`Found ${t3dFiles.length} test file(s)\n`)

// Analyze features before parsing
console.log('Pre-Parse Feature Analysis:')
console.log('-'.repeat(40))
t3dFiles.forEach(file => {
    const content = fs.readFileSync(file, 'utf8')
    const features = analyzeT3DFeatures(content)
    console.log(`${path.basename(file)}: ${features.join(', ')}`)
})

// Test each file
for (const file of t3dFiles) {
    await testParseFile(file)
}

// Summary
console.log('\n\n' + '='.repeat(60))
console.log('SUMMARY')
console.log('='.repeat(60))
console.log(`\nPassed: ${results.passed.length}`)
results.passed.forEach(r => console.log(`  - ${r.file} (${r.objects} objects)`))

console.log(`\nFailed: ${results.failed.length}`)
results.failed.forEach(r => {
    const errorStr = typeof r.error === 'string' ? r.error.substring(0, 100) : JSON.stringify(r.error).substring(0, 100)
    console.log(`  - ${r.file}: ${errorStr}`)
})

if (results.unsupportedFeatures.size > 0) {
    console.log(`\nUnsupported Features Detected:`)
    results.unsupportedFeatures.forEach(f => console.log(`  - ${f}`))
}

console.log('\n' + '='.repeat(60))
console.log('CONCLUSION')
console.log('='.repeat(60))
console.log(`
The UEBlueprint library primarily supports parsing Unreal Engine
Blueprint serialization format, which uses "Begin Object...End Object"
syntax. This is the format used when copying Blueprint nodes in the
Unreal Editor.

T3D (Text-to-3D) format features that are NOT supported:
- Begin Actor / End Actor blocks
- Begin Map / End Map blocks
- Begin Brush / Begin Polygon (geometry data)
- Component hierarchy in T3D format
- Level/World object definitions

Features that ARE supported:
- Blueprint nodes (K2Node_*)
- Material graph nodes
- PCG graph nodes
- Niagara graph nodes
- Sound cue graph nodes
- Node connections (LinkedTo)
- Pin definitions (CustomProperties Pin)
- Comment nodes
- Knot nodes (reroute)
`)
