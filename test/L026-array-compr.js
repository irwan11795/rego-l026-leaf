// L026-array-compr: array comprehensions `[t | body]` (DESIGN.md "Leaves"). Expected outcomes are OPA v1.23.0's.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { rego } from '../src/index.js';

const input = '[3,1,3]';
const run = (query, extra = {}) => rego({ query, input, ...extra });

test('the body collects the head term, in order, duplicates kept', () => {
  assert.equal(run('x := [v | v := input[_]]'),
    '[{"bindings":{"x":[3,1,3]},"expressions":[{"text":"x := [v | v := input[_]]","value":true}]}]');
  assert.equal(run('x := [v | v := input[_]; v > 1]'),
    '[{"bindings":{"x":[3,3]},"expressions":[{"text":"x := [v | v := input[_]; v > 1]","value":true}]}]');
  assert.equal(run('x := [[v] | v := input[_]]'),
    '[{"bindings":{"x":[[3],[1],[3]]},"expressions":[{"text":"x := [[v] | v := input[_]]","value":true}]}]');
  assert.equal(run('x := [v * 2 | v := 3]'),
    '[{"bindings":{"x":[6]},"expressions":[{"text":"x := [v * 2 | v := 3]","value":true}]}]');
});

test('a body that never holds collects nothing, and the comprehension is still defined', () => {
  assert.equal(run('x := [1 | false]'),
    '[{"bindings":{"x":[]},"expressions":[{"text":"x := [1 | false]","value":true}]}]');
  assert.equal(run('x := [1 | input.zzz]'),
    '[{"bindings":{"x":[]},"expressions":[{"text":"x := [1 | input.zzz]","value":true}]}]');
  assert.equal(run('x := [input.zzz | true]'),
    '[{"bindings":{"x":[]},"expressions":[{"text":"x := [input.zzz | true]","value":true}]}]');
});

test('the closure sees the variables bound around it and leaks none of its own', () => {
  assert.equal(run('y := 1; x := [z | z = y]'),
    '[{"bindings":{"x":[1],"y":1},"expressions":[{"text":"y := 1","value":true},'
    + '{"text":"x := [z | z = y]","value":true}]}]');
  assert.equal(run('y := 1; x := [y | y = 2]'),
    '[{"bindings":{"x":[],"y":1},"expressions":[{"text":"y := 1","value":true},'
    + '{"text":"x := [y | y = 2]","value":true}]}]');
  assert.equal(run('x := [y | y := 1]; y := 2'),
    '[{"bindings":{"x":[1],"y":2},"expressions":[{"text":"x := [y | y := 1]","value":true},'
    + '{"text":"y := 2","value":true}]}]');
  assert.equal(run('x := [v | some v; v := 1]'),
    '[{"bindings":{"x":[1]},"expressions":[{"text":"x := [v | some v; v := 1]","value":true}]}]');
});

test('nested and embedded comprehensions', () => {
  assert.equal(run('x := [v | v := [w | w := input[_]][_]]'),
    '[{"bindings":{"x":[3,1,3]},"expressions":[{"text":"x := [v | v := [w | w := input[_]][_]]","value":true}]}]');
  assert.equal(run('x := [1 | true][0]'),
    '[{"bindings":{"x":1},"expressions":[{"text":"x := [1 | true][0]","value":true}]}]');
  assert.equal(run('[y] = [v | v := 1]'),
    '[{"bindings":{"y":1},"expressions":[{"text":"[y] = [v | v := 1]","value":true}]}]');
});

test('in a rule, and a body is required', () => {
  assert.equal(rego({ query: 'data.t.p', modules: ['package t\np := [v | v := [1, 2][_]]'] }),
    '[{"expressions":[{"text":"data.t.p","value":[1,2]}]}]');
  assert.throws(() => run('x := [v | ]'),
    (err) => err.code === 'rego_parse_error' && err.message === 'unexpected token "]"');
});
