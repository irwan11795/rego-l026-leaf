// L026-array-compr: Array comprehensions `[t | body]`. Its row is in DESIGN.md "Leaves".
//
// The collections leaf reads the first element and hands a `|` after it here; what follows is a body, read up to
// the closing `]`. The comprehension is a closure: its body runs under the variables bound around it, each way the
// body holds gives the head term's values in that way's order, duplicates kept, and no binding made inside leaks
// out. A body that never holds, or a head term undefined in a way the body holds, contributes nothing, so the
// comprehension itself is always the one array it collects.

import { evalBody, evaluate } from '../core/eval.js';
import { defineNode, defineSyntax } from '../core/registry.js';
import { arrayOf } from '../core/value.js';

function parseArrayCompr(p, first, open) {
  if (p.at(']')) p.fail('unexpected token "]"');
  const body = p.parseBody(']');
  return { kind: 'ArrayCompr', text: p.text(open), term: first, body };
}

function* evalArrayCompr(node, env) {
  const values = [];
  for (const inner of evalBody(node.body, env)) {
    for (const [value] of evaluate(node.term, inner)) values.push(value);
  }
  yield [arrayOf(values), env];
}

defineSyntax('comprehension', 'array', parseArrayCompr);
defineNode('ArrayCompr', evalArrayCompr);
