const { Canvas, loadImage, FontLibrary } = require('skia-canvas');
const satori = require('satori').default;
const fs = require('fs/promises');
const React = require('react');
const { performance, PerformanceObserver } = require('perf_hooks');

// Setup a listener to log measurements automatically
const obs = new PerformanceObserver((items) => {
    items.getEntries().forEach((entry) => {
        console.log(`⏱️  ${entry.name}: ${entry.duration.toFixed(2)}ms`);
    });
});
obs.observe({ entryTypes: ['measure'] });

async function generateProject() {
    performance.mark('start');

    // 1. Load Font
    performance.mark('io-start');
    const fontData = await fs.readFile('./fonts/Inter-Regular.ttf');
    const PAGE_WIDTH = 595;
    const PAGE_HEIGHT = 842;
    const MARGIN = 40;
    performance.mark('io-end');
    performance.measure('File I/O (Font Loading)', 'io-start', 'io-end');

    FontLibrary.use('inter', ['./fonts/Inter-Regular.ttf']);

    // Mock Data
    const items = Array.from({ length: 30 }, (_, i) => ({
        title: `Item #${i + 1}`,
        desc: "This is a dynamically measured description to test pagination logic."
    }));

    // --- MEASUREMENT & PAGINATION LOGIC ---
    performance.mark('measure-logic-start');
    const pages = [];
    let currentPageItems = [];
    let currentY = MARGIN;

    for (const item of items) {
        const element = (
            <div style={{ display: 'flex', flexDirection: 'column', padding: '10px', width: '100%' }}>
                <b style={{ fontSize: '16px' }}>{item.title}</b>
                <p style={{ fontSize: '12px', color: '#666' }}>{item.desc}</p>
            </div>
        );

        const svgMeasure = await satori(element, {
            width: PAGE_WIDTH - (MARGIN * 2),
            height: undefined,
            fonts: [{ name: 'Inter', data: fontData, weight: 400 }]
        });

        const heightMatch = svgMeasure.match(/height="(\d+(?:\.\d+)?)"/);
        const itemHeight = heightMatch ? parseFloat(heightMatch[1]) : 50;

        if (currentY + itemHeight > PAGE_HEIGHT - MARGIN) {
            pages.push(currentPageItems);
            currentPageItems = [item];
            currentY = MARGIN + itemHeight;
        } else {
            currentPageItems.push(item);
            currentY += itemHeight;
        }
    }
    pages.push(currentPageItems);
    performance.mark('measure-logic-end');
    performance.measure('Pagination & Satori Measurement', 'measure-logic-start', 'measure-logic-end');

    // --- RENDERING PHASE ---
    performance.mark('render-start');
    const canvas = new Canvas(PAGE_WIDTH, PAGE_HEIGHT);

    for (const [index, pageItems] of pages.entries()) {
        const ctx = index === 0 ? canvas.getContext("2d") : canvas.newPage();

        const svg = await satori(
            <div style={{
                display: 'flex', flexDirection: 'column',
                width: '100%', height: '100%', padding: MARGIN,
                backgroundColor: 'white',
                fontFamily: 'Inter'
            }}>
                <h1 style={{ fontSize: '24px', borderBottom: '2px solid #1a73e8' }}>Report - Page {index + 1}</h1>
                {pageItems.map((item, i) => (
                    <div key={i} style={{ display: 'flex', flexDirection: 'column', padding: '10px', borderBottom: '1px solid #eee' }}>
                        <b style={{ fontSize: '16px' }}>{item.title}</b>
                        <p style={{ fontSize: '12px' }}>{item.desc}</p>
                    </div>
                ))}
            </div>,
            { width: PAGE_WIDTH, height: PAGE_HEIGHT, embedFont: false, fonts: [{ name: 'Inter', data: fontData }] }
        );

        const img = await loadImage(`data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`);
        ctx.drawImage(img, 0, 0);
    }
    performance.mark('render-end');
    performance.measure('Canvas Rendering Phase', 'render-start', 'render-end');

    // --- EXPORT PHASE ---
    performance.mark('save-start');
    await canvas.toFile("output.pdf");
    performance.mark('save-end');
    performance.measure('PDF Export (toFile)', 'save-start', 'save-end');

    performance.mark('end');
    performance.measure('Total Execution Time', 'start', 'end');
}

generateProject();