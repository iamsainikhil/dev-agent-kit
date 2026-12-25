import assert from 'node:assert/strict';
import { test } from 'node:test';
import vm from 'node:vm';
import { panelHeadScript, resolvePanels } from './panel-layout.mjs';

test('saved widths are kept in range and fitted to the viewport', () => {
  const saved = { left: 2, right: 29, leftClosed: true };
  assert.deepEqual(resolvePanels(saved, 120), {
    left: 12, right: 29, leftClosed: true, rightClosed: false,
  });
  assert.equal(resolvePanels(saved, 80).right, 24);
  assert.equal(resolvePanels(saved, 50).right, 18.75);
});

test('invalid saved layouts fall back to the defaults', () => {
  const defaults = { left: undefined, right: undefined, leftClosed: false, rightClosed: false };
  const invalid = { left: '20', right: null, leftClosed: 'no', rightClosed: 1 };
  for (const saved of [undefined, null, 'text', 4, [], invalid]) {
    assert.deepEqual(resolvePanels(saved, 90), defaults);
  }
});

function runHeadScript(getItem) {
  const styles = {};
  const attributes = {};
  const documentElement = {
    clientWidth: 1600,
    style: {
      setProperty: (name, value) => (styles[name] = value),
      removeProperty: (name) => delete styles[name],
    },
    toggleAttribute: (name, on) => (attributes[name] = on),
  };
  vm.runInNewContext(panelHeadScript(), {
    document: { documentElement },
    getComputedStyle: () => ({ fontSize: '16px' }),
    localStorage: { getItem },
  });
  return { styles, attributes };
}

test('the inline head script is self-contained and survives unusable storage', () => {
  const { styles, attributes } = runHeadScript(() => '{"left":20,"rightClosed":true}');
  assert.deepEqual(styles, { '--pf-left-width': '20rem' });
  assert.deepEqual(attributes, { 'data-panels': true, 'data-left-closed': false, 'data-right-closed': true });

  const blocked = () => {
    throw new Error('SecurityError');
  };
  for (const getItem of [() => '{broken', () => null, blocked]) {
    assert.deepEqual(runHeadScript(getItem).styles, {});
  }
});
