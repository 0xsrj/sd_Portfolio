'use strict';
/*
  Safe formula language (PRD §7.6). No eval, no access to anything except the record's own fields.
  Syntax:  {Field name}  numbers  "strings"  + - * / %  == != < > <= >=  && ||  !
  Functions: if, and, or, not, empty, round, abs, min, max, concat, upper, lower, len, today, days_between
  Dates are ISO strings (YYYY-MM-DD) and compare as strings; days_between(a, b) returns whole days.
*/
function tokenize(src) {
  const toks = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) { i++; continue; }
    if (c === '{') { const j = src.indexOf('}', i); if (j < 0) throw new Error('Unclosed {field}'); toks.push({ t: 'field', v: src.slice(i + 1, j).trim() }); i = j + 1; continue; }
    if (c === '"') { let j = i + 1, s = ''; while (j < src.length && src[j] !== '"') { if (src[j] === '\\') j++; s += src[j++]; } if (j >= src.length) throw new Error('Unclosed string'); toks.push({ t: 'str', v: s }); i = j + 1; continue; }
    if (/[0-9.]/.test(c)) { const m = src.slice(i).match(/^\d*\.?\d+/); toks.push({ t: 'num', v: parseFloat(m[0]) }); i += m[0].length; continue; }
    if (/[A-Za-z_]/.test(c)) { const m = src.slice(i).match(/^[A-Za-z_]\w*/); toks.push({ t: 'id', v: m[0].toLowerCase() }); i += m[0].length; continue; }
    const two = src.slice(i, i + 2);
    if (['==', '!=', '<=', '>=', '&&', '||'].includes(two)) { toks.push({ t: 'op', v: two }); i += 2; continue; }
    if ('+-*/%<>!(),'.includes(c)) { toks.push({ t: 'op', v: c }); i++; continue; }
    throw new Error(`Unexpected character "${c}"`);
  }
  return toks;
}

const PREC = { '||': 1, '&&': 2, '==': 3, '!=': 3, '<': 4, '>': 4, '<=': 4, '>=': 4, '+': 5, '-': 5, '*': 6, '/': 6, '%': 6 };

function parse(src) {
  const toks = tokenize(src);
  let p = 0;
  const peek = () => toks[p];
  const eat = (v) => { const t = toks[p]; if (!t || (v && t.v !== v)) throw new Error(`Expected "${v}"`); p++; return t; };
  function primary() {
    const t = toks[p++];
    if (!t) throw new Error('Unexpected end of formula');
    if (t.t === 'num' || t.t === 'str') return { k: 'lit', v: t.v };
    if (t.t === 'field') return { k: 'field', v: t.v };
    if (t.t === 'id') {
      if (t.v === 'true' || t.v === 'false') return { k: 'lit', v: t.v === 'true' };
      eat('(');
      const args = [];
      if (peek() && peek().v !== ')') { args.push(expr(0)); while (peek() && peek().v === ',') { p++; args.push(expr(0)); } }
      eat(')');
      return { k: 'call', fn: t.v, args };
    }
    if (t.v === '(') { const e = expr(0); eat(')'); return e; }
    if (t.v === '-' || t.v === '!') return { k: 'un', op: t.v, a: primary() };
    throw new Error(`Unexpected "${t.v}"`);
  }
  function expr(min) {
    let left = primary();
    while (peek() && peek().t === 'op' && PREC[peek().v] && PREC[peek().v] > min) {
      const op = toks[p++].v;
      left = { k: 'bin', op, a: left, b: expr(PREC[op]) };
    }
    return left;
  }
  const ast = expr(0);
  if (p < toks.length) throw new Error(`Unexpected "${toks[p].v}"`);
  return ast;
}

const isEmpty = (v) => v === null || v === undefined || v === '' || (Array.isArray(v) && !v.length);
const num = (v) => (isEmpty(v) ? 0 : Number(v));
const FN = {
  if: (a) => (a[0] ? a[1] : a[2] ?? ''),
  and: (a) => a.every(Boolean), or: (a) => a.some(Boolean), not: (a) => !a[0],
  empty: (a) => isEmpty(a[0]),
  round: (a) => { const d = num(a[1]); const m = 10 ** d; return Math.round(num(a[0]) * m) / m; },
  abs: (a) => Math.abs(num(a[0])), min: (a) => Math.min(...a.map(num)), max: (a) => Math.max(...a.map(num)),
  concat: (a) => a.map((x) => (isEmpty(x) ? '' : String(x))).join(''),
  upper: (a) => String(a[0] ?? '').toUpperCase(), lower: (a) => String(a[0] ?? '').toLowerCase(),
  len: (a) => (Array.isArray(a[0]) ? a[0].length : String(a[0] ?? '').length),
  today: () => new Date().toISOString().slice(0, 10),
  days_between: (a) => Math.round((new Date(String(a[1]).slice(0, 10)) - new Date(String(a[0]).slice(0, 10))) / 86400000),
};

function evaluate(ast, getField) {
  switch (ast.k) {
    case 'lit': return ast.v;
    case 'field': return getField(ast.v);
    case 'un': { const v = evaluate(ast.a, getField); return ast.op === '-' ? -num(v) : !v; }
    case 'call': {
      if (!FN[ast.fn]) throw new Error(`Unknown function ${ast.fn}()`);
      if (ast.fn === 'if') { const c = evaluate(ast.args[0], getField); return evaluate(c ? ast.args[1] : (ast.args[2] || { k: 'lit', v: '' }), getField); }
      return FN[ast.fn](ast.args.map((x) => evaluate(x, getField)));
    }
    case 'bin': {
      const a = evaluate(ast.a, getField);
      if (ast.op === '&&') return a && evaluate(ast.b, getField);
      if (ast.op === '||') return a || evaluate(ast.b, getField);
      const b = evaluate(ast.b, getField);
      switch (ast.op) {
        case '+': return (typeof a === 'string' || typeof b === 'string') ? `${a ?? ''}${b ?? ''}` : num(a) + num(b);
        case '-': return num(a) - num(b);
        case '*': return num(a) * num(b);
        case '/': if (num(b) === 0) throw new Error('Division by zero'); return num(a) / num(b);
        case '%': return num(a) % num(b);
        case '==': return a == b; // eslint-disable-line eqeqeq
        case '!=': return a != b; // eslint-disable-line eqeqeq
        case '<': return a < b; case '>': return a > b; case '<=': return a <= b; case '>=': return a >= b;
      }
    }
  }
  throw new Error('Bad expression');
}

function fieldsUsed(src) {
  try { return tokenize(src).filter((t) => t.t === 'field').map((t) => t.v); } catch (_) { return []; }
}

module.exports = { parse, evaluate, fieldsUsed };
