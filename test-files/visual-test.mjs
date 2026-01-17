#!/usr/bin/env node
/**
 * Visual Testing Script for UEBlueprint
 * Generates screenshots of various test samples and inspects for visual errors
 */

import { chromium } from '@playwright/test';
import http from 'http';
import httpServer from 'http-server';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.join(__dirname, '..');
const SCREENSHOT_DIR = path.join(__dirname, 'screenshots');
const PORT = 8282;

// Test files with their expected visual properties
const TEST_CASES = [
    {
        name: 'test-viewer',
        url: '/test-files/index.html',
        description: 'Test Viewer Page with multiple node types',
        expectedNodes: ['Event Node', 'Branch Node', 'Function Call', 'Variable Get', 'Comment Node']
    },
    {
        name: 'main-blueprint',
        url: '/index.html',
        description: 'Main index.html with WallSconce blueprint',
        expectedNodes: ['FunctionEntry', 'VariableGet', 'CallFunction', 'Knot nodes']
    },
    {
        name: 'debug-page',
        url: '/debug.html',
        description: 'Debug page (empty blueprint)',
        expectedNodes: []
    }
];

// T3D files to test by pasting content
const T3D_TEST_FILES = [
    { file: 'blueprint_event.t3d', name: 'blueprint-event', description: 'Event Node (BeginPlay)' },
    { file: 'blueprint_function_call.t3d', name: 'blueprint-function-call', description: 'Function Call Node' },
    { file: 'blueprint_variable.t3d', name: 'blueprint-variable', description: 'Variable Get Node' },
    { file: 'blueprint_comment.t3d', name: 'blueprint-comment', description: 'Comment Node' },
    { file: 'complex_graph.t3d', name: 'complex-graph', description: 'Complex Graph with connections' },
    { file: 'sound_cue_node.t3d', name: 'sound-cue-node', description: 'Sound Cue Node (may fail)' },
    { file: 'pcg_node.t3d', name: 'pcg-node', description: 'PCG Editor Node (may fail)' },
    { file: 'niagara_node.t3d', name: 'niagara-node', description: 'Niagara Node (may fail)' },
    { file: 'material_expression.t3d', name: 'material-expression', description: 'Material Expression (may fail)' },
    { file: 'blueprint_knot.t3d', name: 'blueprint-knot', description: 'Knot Node (may fail)' },
    { file: 'blueprint_macro.t3d', name: 'blueprint-macro', description: 'Macro Instance (may fail)' }
];

let server = null;

async function startServer() {
    return new Promise((resolve, reject) => {
        server = httpServer.createServer({
            root: ROOT_DIR,
            cors: true,
            logFn: () => {}
        });

        server.server.on('error', (error) => {
            if (error.code === 'EADDRINUSE') {
                console.log(`Port ${PORT} already in use, checking if server is running...`);
                checkServerReady(`http://127.0.0.1:${PORT}/debug.html`)
                    .then(() => resolve())
                    .catch(reject);
            } else {
                reject(error);
            }
        });

        server.listen(PORT, '127.0.0.1', () => {
            console.log(`Server started on http://127.0.0.1:${PORT}`);
            resolve();
        });
    });
}

async function checkServerReady(url) {
    return new Promise((resolve, reject) => {
        const request = http.get(url, res => {
            if (res.statusCode === 200) {
                resolve();
            } else {
                reject(new Error(`Server returned status ${res.statusCode}`));
            }
        });
        request.on('error', reject);
    });
}

async function ensureScreenshotDir() {
    if (!fs.existsSync(SCREENSHOT_DIR)) {
        fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
    }
}

async function takePageScreenshot(page, name, description) {
    const filepath = path.join(SCREENSHOT_DIR, `${name}.png`);
    await page.screenshot({ path: filepath, fullPage: false });
    return { name, filepath, description };
}

async function analyzeScreenshot(page, name) {
    const issues = [];

    // Check for JavaScript errors in console
    const consoleErrors = [];
    page.on('console', msg => {
        if (msg.type() === 'error') {
            consoleErrors.push(msg.text());
        }
    });

    // Check if blueprint element exists and is visible
    const blueprintElement = page.locator('ueb-blueprint');
    const isVisible = await blueprintElement.isVisible().catch(() => false);

    if (!isVisible) {
        issues.push({ type: 'error', message: 'Blueprint element is not visible' });
    }

    // Check for nodes
    const nodeCount = await page.locator('ueb-node').count();

    // Check for common visual issues
    try {
        const blueprintBox = await blueprintElement.boundingBox();
        if (blueprintBox) {
            if (blueprintBox.width < 100 || blueprintBox.height < 100) {
                issues.push({ type: 'warning', message: `Blueprint has very small dimensions: ${blueprintBox.width}x${blueprintBox.height}` });
            }
        }
    } catch (e) {
        issues.push({ type: 'error', message: `Could not get blueprint bounding box: ${e.message}` });
    }

    // Check for pins
    const pinCount = await page.locator('ueb-pin').count();

    // Check for links (connections)
    const linkCount = await page.locator('ueb-link').count();

    // Check for any error text displayed on screen
    const errorText = await page.locator('text=/error|failed|exception/i').count();
    if (errorText > 0) {
        issues.push({ type: 'warning', message: 'Possible error text visible on page' });
    }

    // Check for broken/empty node rendering
    const emptyNodes = await page.evaluate(() => {
        const nodes = document.querySelectorAll('ueb-node');
        let emptyCount = 0;
        for (const node of nodes) {
            const box = node.getBoundingClientRect();
            if (box.width < 10 || box.height < 10) {
                emptyCount++;
            }
        }
        return emptyCount;
    });

    if (emptyNodes > 0) {
        issues.push({ type: 'warning', message: `${emptyNodes} node(s) appear to have very small/empty rendering` });
    }

    // Check for overlapping nodes
    const overlappingNodes = await page.evaluate(() => {
        const nodes = document.querySelectorAll('ueb-node');
        let overlapping = 0;
        const boxes = [];
        for (const node of nodes) {
            const box = node.getBoundingClientRect();
            boxes.push({ x: box.x, y: box.y, w: box.width, h: box.height });
        }
        for (let i = 0; i < boxes.length; i++) {
            for (let j = i + 1; j < boxes.length; j++) {
                const a = boxes[i], b = boxes[j];
                if (a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y) {
                    overlapping++;
                }
            }
        }
        return overlapping;
    });

    if (overlappingNodes > 0) {
        issues.push({ type: 'info', message: `${overlappingNodes} overlapping node pair(s) detected (may be intentional for complex graphs)` });
    }

    return {
        nodeCount,
        pinCount,
        linkCount,
        issues,
        consoleErrors
    };
}

async function pasteContent(page, content) {
    const blueprintLocator = page.locator('ueb-blueprint');
    await blueprintLocator.click({ position: { x: 100, y: 100 } });

    await blueprintLocator.evaluate(
        (blueprint, text) => {
            const event = new ClipboardEvent('paste', {
                bubbles: true,
                cancelable: true,
                clipboardData: new DataTransfer(),
            });
            event.clipboardData.setData('text', text);
            blueprint.dispatchEvent(event);
        },
        content
    );

    // Center content
    await blueprintLocator.evaluate(b => b.template?.centerContentInViewport?.(false)).catch(() => {});

    // Wait for rendering
    await page.waitForTimeout(500);
}

async function runVisualTests() {
    console.log('\n=== UEBlueprint Visual Testing ===\n');

    await ensureScreenshotDir();
    await startServer();

    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
        viewport: { width: 1280, height: 720 }
    });

    const results = {
        timestamp: new Date().toISOString(),
        pageTests: [],
        t3dTests: [],
        summary: {
            total: 0,
            passed: 0,
            warnings: 0,
            errors: 0
        }
    };

    // Test 1: Static page screenshots
    console.log('📸 Taking screenshots of static pages...\n');

    for (const testCase of TEST_CASES) {
        const page = await context.newPage();
        const url = `http://127.0.0.1:${PORT}${testCase.url}`;

        try {
            console.log(`  Testing: ${testCase.name} (${testCase.description})`);
            await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
            await page.waitForTimeout(1000); // Wait for rendering

            const screenshot = await takePageScreenshot(page, testCase.name, testCase.description);
            const analysis = await analyzeScreenshot(page, testCase.name);

            const result = {
                ...testCase,
                screenshot: screenshot.filepath,
                analysis,
                status: analysis.issues.some(i => i.type === 'error') ? 'error' :
                        analysis.issues.some(i => i.type === 'warning') ? 'warning' : 'pass'
            };

            results.pageTests.push(result);
            results.summary.total++;

            if (result.status === 'pass') {
                results.summary.passed++;
                console.log(`    ✅ PASS - ${analysis.nodeCount} nodes, ${analysis.pinCount} pins, ${analysis.linkCount} links`);
            } else if (result.status === 'warning') {
                results.summary.warnings++;
                console.log(`    ⚠️  WARNING - ${analysis.issues.filter(i => i.type === 'warning').map(i => i.message).join(', ')}`);
            } else {
                results.summary.errors++;
                console.log(`    ❌ ERROR - ${analysis.issues.filter(i => i.type === 'error').map(i => i.message).join(', ')}`);
            }
        } catch (e) {
            console.log(`    ❌ FAILED - ${e.message}`);
            results.pageTests.push({
                ...testCase,
                status: 'error',
                error: e.message
            });
            results.summary.total++;
            results.summary.errors++;
        }

        await page.close();
    }

    // Test 2: T3D file paste tests
    console.log('\n📋 Testing T3D file pasting...\n');

    for (const t3dTest of T3D_TEST_FILES) {
        const page = await context.newPage();
        const debugUrl = `http://127.0.0.1:${PORT}/debug.html`;

        try {
            console.log(`  Testing: ${t3dTest.name} (${t3dTest.description})`);
            await page.goto(debugUrl, { waitUntil: 'networkidle', timeout: 30000 });
            await page.waitForTimeout(500);

            // Read and paste T3D content
            const t3dPath = path.join(__dirname, t3dTest.file);
            const t3dContent = fs.readFileSync(t3dPath, 'utf-8');

            await pasteContent(page, t3dContent);

            const screenshot = await takePageScreenshot(page, t3dTest.name, t3dTest.description);
            const analysis = await analyzeScreenshot(page, t3dTest.name);

            // Check if nodes were actually created
            const parseSuccess = analysis.nodeCount > 0;

            const result = {
                ...t3dTest,
                screenshot: screenshot.filepath,
                analysis,
                parseSuccess,
                status: !parseSuccess ? 'error' :
                        analysis.issues.some(i => i.type === 'error') ? 'error' :
                        analysis.issues.some(i => i.type === 'warning') ? 'warning' : 'pass'
            };

            results.t3dTests.push(result);
            results.summary.total++;

            if (parseSuccess) {
                if (result.status === 'pass') {
                    results.summary.passed++;
                    console.log(`    ✅ PASS - ${analysis.nodeCount} nodes, ${analysis.pinCount} pins, ${analysis.linkCount} links`);
                } else if (result.status === 'warning') {
                    results.summary.warnings++;
                    console.log(`    ⚠️  WARNING - Parsed but: ${analysis.issues.filter(i => i.type === 'warning').map(i => i.message).join(', ')}`);
                } else {
                    results.summary.errors++;
                    console.log(`    ❌ ERROR - ${analysis.issues.filter(i => i.type === 'error').map(i => i.message).join(', ')}`);
                }
            } else {
                results.summary.errors++;
                console.log(`    ❌ PARSE FAILED - No nodes created (format may not be supported)`);
            }
        } catch (e) {
            console.log(`    ❌ FAILED - ${e.message}`);
            results.t3dTests.push({
                ...t3dTest,
                status: 'error',
                error: e.message
            });
            results.summary.total++;
            results.summary.errors++;
        }

        await page.close();
    }

    await browser.close();

    // Write results to JSON
    const resultsPath = path.join(SCREENSHOT_DIR, 'visual-test-results.json');
    fs.writeFileSync(resultsPath, JSON.stringify(results, null, 2));

    // Generate markdown report
    await generateReport(results);

    console.log('\n=== Summary ===');
    console.log(`Total Tests: ${results.summary.total}`);
    console.log(`Passed: ${results.summary.passed}`);
    console.log(`Warnings: ${results.summary.warnings}`);
    console.log(`Errors: ${results.summary.errors}`);
    console.log(`\nScreenshots saved to: ${SCREENSHOT_DIR}`);
    console.log(`Results saved to: ${resultsPath}`);

    if (server && server.close) {
        server.close();
    }

    return results;
}

async function generateReport(results) {
    const reportPath = path.join(SCREENSHOT_DIR, 'VISUAL_TEST_REPORT.md');

    let report = `# UEBlueprint Visual Test Report

## Test Summary

- **Date**: ${results.timestamp}
- **Total Tests**: ${results.summary.total}
- **Passed**: ${results.summary.passed}
- **Warnings**: ${results.summary.warnings}
- **Errors**: ${results.summary.errors}

## Page Tests

| Test | Description | Nodes | Pins | Links | Status |
|------|-------------|-------|------|-------|--------|
`;

    for (const test of results.pageTests) {
        const statusIcon = test.status === 'pass' ? '✅' : test.status === 'warning' ? '⚠️' : '❌';
        const nodes = test.analysis?.nodeCount ?? 'N/A';
        const pins = test.analysis?.pinCount ?? 'N/A';
        const links = test.analysis?.linkCount ?? 'N/A';
        report += `| ${test.name} | ${test.description} | ${nodes} | ${pins} | ${links} | ${statusIcon} ${test.status.toUpperCase()} |\n`;
    }

    report += `
## T3D File Paste Tests

| Test | Description | Parsed | Nodes | Pins | Links | Status |
|------|-------------|--------|-------|------|-------|--------|
`;

    for (const test of results.t3dTests) {
        const statusIcon = test.status === 'pass' ? '✅' : test.status === 'warning' ? '⚠️' : '❌';
        const parsed = test.parseSuccess ? 'Yes' : 'No';
        const nodes = test.analysis?.nodeCount ?? 'N/A';
        const pins = test.analysis?.pinCount ?? 'N/A';
        const links = test.analysis?.linkCount ?? 'N/A';
        report += `| ${test.name} | ${test.description} | ${parsed} | ${nodes} | ${pins} | ${links} | ${statusIcon} ${test.status.toUpperCase()} |\n`;
    }

    report += `
## Visual Issues Found

`;

    const allTests = [...results.pageTests, ...results.t3dTests];
    const testsWithIssues = allTests.filter(t => t.analysis?.issues?.length > 0);

    if (testsWithIssues.length === 0) {
        report += 'No visual issues detected.\n';
    } else {
        for (const test of testsWithIssues) {
            report += `### ${test.name}\n\n`;
            for (const issue of test.analysis.issues) {
                const icon = issue.type === 'error' ? '❌' : issue.type === 'warning' ? '⚠️' : 'ℹ️';
                report += `- ${icon} **${issue.type.toUpperCase()}**: ${issue.message}\n`;
            }
            report += '\n';
        }
    }

    report += `
## Screenshots

All screenshots are saved in the \`screenshots/\` directory:

`;

    for (const test of allTests) {
        if (test.screenshot) {
            report += `- \`${path.basename(test.screenshot)}\` - ${test.description}\n`;
        }
    }

    report += `
## Recommendations

`;

    // Generate recommendations based on findings
    const failedT3d = results.t3dTests.filter(t => !t.parseSuccess);
    if (failedT3d.length > 0) {
        report += `### T3D Format Support\n\n`;
        report += `The following T3D formats failed to parse:\n`;
        for (const t of failedT3d) {
            report += `- ${t.name}: ${t.description}\n`;
        }
        report += `\nThis is expected behavior for formats that are not yet supported or require specific UE clipboard format.\n\n`;
    }

    const nodeIssues = allTests.filter(t => t.analysis?.issues?.some(i => i.message.includes('node')));
    if (nodeIssues.length > 0) {
        report += `### Node Rendering Issues\n\n`;
        report += `Some tests showed potential node rendering issues. Review the screenshots to verify.\n\n`;
    }

    fs.writeFileSync(reportPath, report);
    console.log(`\nReport generated: ${reportPath}`);
}

// Run the tests
runVisualTests().catch(console.error);
