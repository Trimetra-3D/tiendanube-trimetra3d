import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('Stock de la ficha al cambiar variantes sin contador nativo', () => {
    const theme = readFileSync(new URL('../static/js/store.js.tpl', import.meta.url), 'utf8');
    const start = theme.indexOf('// Keep the PDP status');
    const end = theme.indexOf("var sku = parent.find('.js-product-sku');", start);
    assert.ok(start > theme.indexOf('function changeVariant(variant)') && end > start);
    const sync = new Function('document', 'variant', theme.slice(start, end));
    const fields = {};
    const root = { querySelector: selector => fields[selector.split('availability-')[1]] ??= { style: {} } };
    const document = { querySelector: () => root };
    function select(stock, available, element = '#single-product') {
        sync(document, { element, stock, available });
        return [fields.available.style.display, fields.unavailable.style.display,
            fields['stock-label'].hidden, fields['stock-count'].textContent];
    }
    assert.deepEqual(select(353, true), ['', 'none', false, '353']);
    assert.deepEqual(select(0, false), ['none', '', true, '']);
    assert.deepEqual(select(20, true), ['', 'none', false, '20']);
    assert.deepEqual(select(0, false, '#quickshop'), ['', 'none', false, '20']);
    assert.deepEqual(select(null, true), ['', 'none', true, '']);
    assert.deepEqual(select(-1, true), ['', 'none', true, '']);
    assert.deepEqual(select(5, false), ['none', '', true, '']);
});
