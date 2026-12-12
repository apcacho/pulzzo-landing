(function(){var e=[`click`,`change`,`input`,`submit`,`keydown`,`keyup`,`keypress`,`blur`,`focus`,`dblclick`,`mousedown`,`mouseup`,`mouseover`,`mouseout`,`mouseenter`,`mouseleave`,`error`,`load`,`toggle`,`scroll`,`pointerdown`,`pointerup`,`dragstart`,`drop`,`paste`];function t(e){return String(e).replace(/(\s)on([a-z]+)=("|')/gi,(e,t,n,r)=>`${t}data-pz-on${n.toLowerCase()}=${r}`)}const __pzInline=(()=>{
// ---------- léxico ----------
const PUNCT = ['===', '!==', '?.', '=>', '==', '!=', '<=', '>=', '&&', '||', '??', '(', ')', '{', '}', '[', ']', '.', ',', ';', ':', '?', '=', '+', '-', '*', '/', '%', '!', '<', '>'];

function tokenize(src) {
  const t = [];
  let i = 0;
  const s = String(src);
  // «/» abre una expresión regular solo donde se espera un operando.
  const operandExpected = () => {
    const l = t[t.length - 1];
    if (!l) return true;
    if (l.k === 'num' || l.k === 'str' || l.k === 'regex') return false;
    if (l.k === 'id') return ['return', 'typeof'].includes(l.v);
    return ![')', ']', '}'].includes(l.k);
  };
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    if (c === "'" || c === '"') {
      let j = i + 1, out = '';
      while (j < s.length && s[j] !== c) {
        if (s[j] === '\\' && j + 1 < s.length) {
          const n = s[j + 1];
          if (n === 'u' && /^[0-9a-fA-F]{4}$/.test(s.slice(j + 2, j + 6))) { out += String.fromCharCode(parseInt(s.slice(j + 2, j + 6), 16)); j += 6; continue; }
          out += n === 'n' ? '\n' : n === 't' ? '\t' : n === 'r' ? '\r' : n; j += 2;
        } else { out += s[j]; j++; }
      }
      if (j >= s.length) throw new Error('cadena sin cerrar');
      t.push({ k: 'str', v: out }); i = j + 1; continue;
    }
    if (/[0-9]/.test(c)) {
      const m = /^[0-9]+(\.[0-9]+)?/.exec(s.slice(i));
      t.push({ k: 'num', v: Number(m[0]) }); i += m[0].length; continue;
    }
    if (/[A-Za-z_$]/.test(c)) {
      const m = /^[A-Za-z_$][\w$]*/.exec(s.slice(i));
      t.push({ k: 'id', v: m[0] }); i += m[0].length; continue;
    }
    if (c === '/' && operandExpected()) {
      let j = i + 1, inClass = false;
      while (j < s.length && (s[j] !== '/' || inClass)) {
        if (s[j] === '\\') j++;
        else if (s[j] === '[') inClass = true;
        else if (s[j] === ']') inClass = false;
        j++;
      }
      if (j >= s.length) throw new Error('expresión regular sin cerrar');
      const body = s.slice(i + 1, j);
      const fl = /^[a-z]*/.exec(s.slice(j + 1))[0];
      t.push({ k: 'regex', v: body, f: fl }); i = j + 1 + fl.length; continue;
    }
    const p = PUNCT.find((x) => s.startsWith(x, i));
    if (!p) throw new Error('carácter no soportado: ' + c);
    // «?.» seguido de dígito es un ternario, no un acceso opcional.
    if (p === '?.' && /[0-9]/.test(s[i + 2] || '')) { t.push({ k: '?' }); i++; continue; }
    t.push({ k: p }); i += p.length;
  }
  return t;
}

// ---------- sintaxis ----------
// Subconjunto de JavaScript que usan los manejadores de la copia: llamadas, miembros, `?.`, asignaciones,
// `const`/`let`, `if`/bloques, `return`, literales de objeto y arreglo, regex, operadores lógicos, de comparación
// y ternario, funciones flecha. Si algo no se entiende se lanza error y no se ejecuta nada.
function parse(src) {
  const t = tokenize(src);
  let p = 0;
  const peek = (n = 0) => t[p + n];
  const is = (k, n = 0) => { const x = t[p + n]; return !!x && x.k === k; };
  const isId = (v, n = 0) => { const x = t[p + n]; return !!x && x.k === 'id' && x.v === v; };
  const eat = (k) => { const x = t[p]; if (!x || x.k !== k) throw new Error('se esperaba ' + k); p++; return x; };

  function arrowAhead() {
    // () =>   |   (a, b) =>   |   a =>
    if (is('id') && is('=>', 1)) return true;
    if (!is('(')) return false;
    let q = 1;
    if (is(')', q)) return is('=>', q + 1);
    for (;;) {
      if (!is('id', q)) return false;
      q++;
      if (is(',', q)) { q++; continue; }
      return is(')', q) && is('=>', q + 1);
    }
  }
  function arrow() {
    const params = [];
    if (is('id')) params.push(eat('id').v);
    else {
      eat('(');
      while (!is(')')) { params.push(eat('id').v); if (is(',')) p++; }
      eat(')');
    }
    eat('=>');
    if (is('{')) return { t: 'arrow', params, block: block() };
    return { t: 'arrow', params, body: assignment() };
  }
  function primary() {
    const x = peek();
    if (!x) throw new Error('fin inesperado');
    if (arrowAhead()) return arrow();
    if (x.k === 'str' || x.k === 'num') { p++; return { t: 'lit', v: x.v }; }
    if (x.k === 'regex') { p++; return { t: 'regex', v: x.v, f: x.f }; }
    if (x.k === '(') { p++; const e = expression(); eat(')'); return e; }
    if (x.k === '[') {
      p++; const items = [];
      while (!is(']')) { items.push(assignment()); if (is(',')) p++; else break; }
      eat(']'); return { t: 'array', items };
    }
    if (x.k === '{') {
      p++; const props = [];
      while (!is('}')) {
        const kt = peek();
        if (!kt || (kt.k !== 'id' && kt.k !== 'str' && kt.k !== 'num')) throw new Error('propiedad no soportada');
        p++;
        const key = String(kt.v);
        if (is(':')) { p++; props.push([key, assignment()]); }
        else if (kt.k === 'id') props.push([key, { t: 'ref', name: key }]);
        else throw new Error('propiedad no soportada');
        if (is(',')) p++; else break;
      }
      eat('}'); return { t: 'object', props };
    }
    if (x.k === 'id') {
      p++;
      if (x.v === 'true') return { t: 'lit', v: true };
      if (x.v === 'false') return { t: 'lit', v: false };
      if (x.v === 'null') return { t: 'lit', v: null };
      if (x.v === 'undefined') return { t: 'lit', v: undefined };
      return { t: 'ref', name: x.v };
    }
    throw new Error('expresión no soportada');
  }
  function postfix() {
    let node = primary(), optional = false;
    for (;;) {
      if (is('.')) { p++; const n = eat('id'); node = { t: 'member', obj: node, name: n.v }; }
      else if (is('?.')) {
        p++; optional = true;
        if (is('(')) { p++; node = { t: 'call', callee: node, args: args(), optional: true }; }
        else if (is('[')) { p++; const k = expression(); eat(']'); node = { t: 'member', obj: node, key: k, optional: true }; }
        else { const n = eat('id'); node = { t: 'member', obj: node, name: n.v, optional: true }; }
      }
      else if (is('[')) { p++; const k = expression(); eat(']'); node = { t: 'member', obj: node, key: k }; }
      else if (is('(')) { p++; node = { t: 'call', callee: node, args: args() }; }
      else break;
    }
    return optional ? { t: 'chain', e: node } : node;
  }
  function args() {
    const a = [];
    while (!is(')')) { a.push(assignment()); if (is(',')) p++; else break; }
    eat(')'); return a;
  }
  function unary() {
    if (is('!')) { p++; return { t: 'not', e: unary() }; }
    if (is('-')) { p++; return { t: 'neg', e: unary() }; }
    if (is('+')) { p++; return { t: 'pos', e: unary() }; }
    if (isId('typeof')) { p++; return { t: 'typeof', e: unary() }; }
    return postfix();
  }
  const LEVELS = [['*', '/', '%'], ['+', '-'], ['<', '>', '<=', '>='], ['===', '!==', '==', '!='], ['&&'], ['||', '??']];
  function binary(level) {
    if (level < 0) return unary();
    let left = binary(level - 1);
    while (peek() && LEVELS[level].includes(peek().k)) {
      const op = t[p++].k;
      left = { t: 'bin', op, l: left, r: binary(level - 1) };
    }
    return left;
  }
  function ternary() {
    const c = binary(LEVELS.length - 1);
    if (is('?')) {
      p++; const a = assignment(); eat(':'); const b = assignment();
      return { t: 'cond', c, a, b };
    }
    return c;
  }
  function assignment() {
    const l = ternary();
    if (is('=')) {
      if (l.t !== 'ref' && l.t !== 'member') throw new Error('asignación no soportada');
      p++; return { t: 'assign', l, r: assignment() };
    }
    return l;
  }
  function expression() {
    let e = assignment();
    while (is(',')) { p++; e = { t: 'seq', a: e, b: assignment() }; }
    return e;
  }
  function endStatement() { if (is(';')) p++; }
  function block() {
    eat('{'); const body = [];
    while (!is('}')) { if (!peek()) throw new Error('bloque sin cerrar'); body.push(statement()); }
    eat('}'); return { t: 'block', body };
  }
  function statement() {
    if (is(';')) { p++; return { t: 'empty' }; }
    if (is('{')) return block();
    if (isId('return')) {
      p++;
      let v = null;
      if (peek() && !is(';') && !is('}')) v = expression();
      endStatement();
      return { t: 'return', v };
    }
    if (isId('if')) {
      p++; eat('('); const c = expression(); eat(')');
      const a = statement(); let b = null;
      if (isId('else')) { p++; b = statement(); }
      return { t: 'if', c, a, b };
    }
    if (isId('const') || isId('let') || isId('var')) {
      p++; const decls = [];
      for (;;) {
        const name = eat('id').v; let init = null;
        if (is('=')) { p++; init = assignment(); }
        decls.push([name, init]);
        if (is(',')) { p++; continue; }
        break;
      }
      endStatement();
      return { t: 'decl', decls };
    }
    const e = expression(); endStatement();
    return { t: 'expr', e };
  }
  const stmts = [];
  while (p < t.length) stmts.push(statement());
  return stmts;
}

// ---------- ejecución ----------
const RETURN = Symbol('return');
const SHORT = Symbol('short');

function lookup(name, ctx) {
  for (let s = ctx.scope; s; s = s.parent) if (s.vars.has(name)) return s;
  return null;
}
function readName(name, ctx) {
  if (name === 'this') return ctx.element;
  if (name === 'event') return ctx.event;
  if (name === 'window') return ctx.global;
  const s = lookup(name, ctx);
  if (s) return s.vars.get(name);
  if (name in ctx.global) return ctx.global[name];
  const lex = ctx.global.__pzLex;
  if (lex && Object.prototype.hasOwnProperty.call(lex, name)) return lex[name][0]();
  throw new ReferenceError(name + ' no está definido');
}
function writeName(name, v, ctx) {
  const s = lookup(name, ctx);
  if (s) { s.vars.set(name, v); return v; }
  const lex = ctx.global.__pzLex;
  if (lex && Object.prototype.hasOwnProperty.call(lex, name) && !(name in ctx.global)) {
    if (!lex[name][1]) throw new TypeError('asignación a constante: ' + name);
    lex[name][1](v); return v;
  }
  ctx.global[name] = v; return v;
}
function key(node, ctx) { return node.key ? evaluate(node.key, ctx) : node.name; }

function evaluate(node, ctx) {
  switch (node.t) {
    case 'lit': return node.v;
    case 'regex': return new RegExp(node.v, node.f);
    case 'ref': return readName(node.name, ctx);
    case 'member': {
      const o = evaluate(node.obj, ctx);
      if (node.optional && (o === null || o === undefined)) throw SHORT;
      return o[key(node, ctx)];
    }
    case 'chain': try { return evaluate(node.e, ctx); } catch (e) { if (e === SHORT) return undefined; throw e; }
    case 'call': {
      let fn, self;
      if (node.callee.t === 'member') {
        self = evaluate(node.callee.obj, ctx);
        if (node.callee.optional && (self === null || self === undefined)) throw SHORT;
        fn = self[key(node.callee, ctx)];
      } else { fn = evaluate(node.callee, ctx); self = ctx.global; }
      if (node.optional && (fn === null || fn === undefined)) throw SHORT;
      if (typeof fn !== 'function') throw new Error('no es función');
      return fn.apply(self, node.args.map((a) => evaluate(a, ctx)));
    }
    case 'array': return node.items.map((a) => evaluate(a, ctx));
    case 'object': { const o = {}; for (const [k, v] of node.props) o[k] = evaluate(v, ctx); return o; }
    case 'arrow': return (...a) => {
      const inner = { ...ctx, scope: { vars: new Map(node.params.map((n, i) => [n, a[i]])), parent: ctx.scope } };
      if (node.block) { const r = exec(node.block, inner); return r && r[RETURN] ? r.v : undefined; }
      return evaluate(node.body, inner);
    };
    case 'not': return !evaluate(node.e, ctx);
    case 'neg': return -evaluate(node.e, ctx);
    case 'pos': return +evaluate(node.e, ctx);
    case 'typeof': {
      if (node.e.t === 'ref') { try { return typeof readName(node.e.name, ctx); } catch (e) { if (e instanceof ReferenceError) return 'undefined'; throw e; } }
      return typeof evaluate(node.e, ctx);
    }
    case 'cond': return evaluate(node.c, ctx) ? evaluate(node.a, ctx) : evaluate(node.b, ctx);
    case 'seq': evaluate(node.a, ctx); return evaluate(node.b, ctx);
    case 'bin': {
      if (node.op === '&&') { const l = evaluate(node.l, ctx); return l ? evaluate(node.r, ctx) : l; }
      if (node.op === '||') { const l = evaluate(node.l, ctx); return l ? l : evaluate(node.r, ctx); }
      if (node.op === '??') { const l = evaluate(node.l, ctx); return l !== null && l !== undefined ? l : evaluate(node.r, ctx); }
      const l = evaluate(node.l, ctx), r = evaluate(node.r, ctx);
      switch (node.op) {
        case '===': return l === r; case '!==': return l !== r;
        case '==': return l == r; case '!=': return l != r; // eslint-disable-line eqeqeq
        case '<': return l < r; case '>': return l > r; case '<=': return l <= r; case '>=': return l >= r;
        case '+': return l + r; case '-': return l - r; case '*': return l * r; case '/': return l / r; case '%': return l % r;
      }
      throw new Error('operador');
    }
    case 'assign': {
      const v = evaluate(node.r, ctx);
      if (node.l.t === 'ref') {
        if (['this', 'event', 'window'].includes(node.l.name)) throw new Error('asignación no soportada');
        return writeName(node.l.name, v, ctx);
      }
      const o = evaluate(node.l.obj, ctx);
      if (o === null || o === undefined) throw new TypeError('asignación a un valor nulo');
      o[key(node.l, ctx)] = v; return v;
    }
  }
  throw new Error('nodo ' + node.t);
}

function exec(st, ctx) {
  switch (st.t) {
    case 'empty': return undefined;
    case 'expr': evaluate(st.e, ctx); return undefined;
    case 'decl': for (const [n, init] of st.decls) ctx.scope.vars.set(n, init ? evaluate(init, ctx) : undefined); return undefined;
    case 'return': return { [RETURN]: true, v: st.v ? evaluate(st.v, ctx) : undefined };
    case 'if': { const b = evaluate(st.c, ctx) ? st.a : st.b; return b ? exec(b, ctx) : undefined; }
    case 'block': {
      const inner = { ...ctx, scope: { vars: new Map(), parent: ctx.scope } };
      for (const s of st.body) { const r = exec(s, inner); if (r && r[RETURN]) return r; }
      return undefined;
    }
  }
  throw new Error('sentencia ' + st.t);
}

function runInlineHandler(code, element, event, global = window) {
  const ctx = { element, event, global, scope: { vars: new Map(), parent: null } };
  let result;
  for (const st of parse(code)) {
    const r = exec(st, ctx);
    if (r && r[RETURN]) {
      result = r.v;
      if (result === false && event) { event.preventDefault(); event.stopPropagation?.(); }
      break;
    }
  }
  return result;
}


return runInlineHandler;
})();function o(e,t,n,r=window){return __pzInline(e,t,n,r)}function s(t,n){let r=[];for(let i of e){let e=`data-pz-on`+i,a=r=>{let i=r.target;for(;i&&i!==t.parentNode;){if(i.nodeType===1&&i.hasAttribute(e)){let t=i.getAttribute(e);try{o(t,i,r)}catch(e){n?n(e,t):console.warn(`[v2] manejador no soportado:`,t,e.message)}return}i=i.parentNode}};t.addEventListener(i,a),r.push(()=>t.removeEventListener(i,a))}return()=>r.forEach(e=>e())}var c=/(\s)style\s*=\s*("([^"]*)"|'([^']*)')/gi,l=0,u=new Map;function d(e){return e.replace(/&quot;/g,`"`).replace(/&#39;/g,`'`).replace(/&lt;/g,`<`).replace(/&gt;/g,`>`).replace(/&amp;/g,`&`)}function f(e){let n=t(e);return n=n.replace(c,(e,t,n,r,i)=>{let a=d(r===void 0?i:r),o=`pzs`+ ++l;return u.set(o,a),`${t}data-pz-style="${o}"`}),n}function p(e,t){let n=e.style;if(!n)return;let r=new CSSStyleSheet;r.replaceSync(`x{${t}}`);let i=r.cssRules[0];if(i&&i.style)for(let e=0;e<i.style.length;e++){let t=i.style[e];n.setProperty(t,i.style.getPropertyValue(t),i.style.getPropertyPriority(t))}}function m(e){let t=e&&e.querySelectorAll?e:document,n=[...t.querySelectorAll(`[data-pz-style]`)];t.nodeType===1&&t.hasAttribute&&t.hasAttribute(`data-pz-style`)&&n.unshift(t);for(let e of n){let t=e.getAttribute(`data-pz-style`),n=u.get(t);if(n==null&&e.hasAttribute(`data-pz-style-css`)&&(n=e.getAttribute(`data-pz-style-css`)),e.removeAttribute(`data-pz-style-css`),e.removeAttribute(`data-pz-style`),n==null||!String(n).trim())continue;try{p(e,n)}catch{}let r=k(e);r&&O(r)}}var h=!1;function g(){if(h)return;h=!0;let e=Element.prototype,t=Object.getOwnPropertyDescriptor(e,`innerHTML`);Object.defineProperty(e,"innerHTML",{configurable:!0,enumerable:t.enumerable,get(){return t.get.call(this)},set(e){t.set.call(this,typeof e==`string`?f(e):e),m(this)}});let n=Object.getOwnPropertyDescriptor(e,`outerHTML`);n&&n.set&&Object.defineProperty(e,"outerHTML",{configurable:!0,enumerable:n.enumerable,get(){return n.get.call(this)},set(e){let t=this.parentNode;n.set.call(this,typeof e==`string`?f(e):e),t&&m(t)}});let r=e.insertAdjacentHTML;e.insertAdjacentHTML=function(e,t){let n=/^(beforebegin|afterend)$/i.test(e)?this.parentNode:this,i=r.call(this,e,typeof t==`string`?f(t):t);return n&&m(n),i};let i=Document.prototype.createElement;Document.prototype.createElement=function(e,t){let n=i.call(this,e,t);return String(e).toLowerCase()===`style`&&typeof CSSStyleSheet==`function`&&E(n,this),n}}var _=new WeakMap,v=new Set,y=new WeakMap,b=new WeakMap,x=Object.getOwnPropertyDescriptor(Node.prototype,`textContent`),S=Object.getOwnPropertyDescriptor(HTMLStyleElement.prototype,`sheet`)||Object.getOwnPropertyDescriptor(Element.prototype,`sheet`);function C(e){let t=_.get(e);if(t){try{t.replaceSync(x.get.call(e)||``)}catch{}T(e.ownerDocument)}}function w(e){let t=[],n=e=>{for(let r=e.firstChild;r;r=r.nextSibling)r.nodeType===8&&b.has(r)?t.push({kind:`adopted`,sheet:_.get(b.get(r))}):r.nodeType===1&&r.tagName===`LINK`&&/stylesheet/i.test(r.getAttribute(`rel`)||``)?t.push({kind:`link`,node:r}):r.nodeType===1&&r.tagName===`STYLE`&&t.push({kind:`style`,node:r}),r.nodeType===1&&n(r)};return n(e),t}function T(e){let t=w(e).filter(e=>e.kind===`adopted`).map(e=>e.sheet);if(!t.length)return;let n=v,r=e.adoptedStyleSheets.filter(e=>!n.has(e));e.adoptedStyleSheets=[...t,...r]}function E(e,t){let n=new CSSStyleSheet;_.set(e,n),v.add(n);let r=t.createComment(`pz-style`);y.set(e,r),b.set(r,e),Object.defineProperty(e,"textContent",{configurable:!0,get(){return x.get.call(this)},set(e){x.set.call(this,e),C(this)}}),Object.defineProperty(e,"sheet",{configurable:!0,get(){if(this.isConnected){let e=S.get.call(this);if(e)return e}return _.get(this)||null}})}var D=new WeakMap;function O(e){let t=[],n=e=>{for(let r=e.firstChild;r;r=r.nextSibling){if(r.nodeType===8&&b.has(r)){let e=_.get(b.get(r));e&&t.push(e)}r.nodeType===1&&r.shadowRoot==null&&n(r)}};n(e);let r=new Set(D.get(e)||[]),i=e.adoptedStyleSheets.filter(e=>!r.has(e));e.adoptedStyleSheets=[...t,...i],D.set(e,t)}function k(e){try{let t=e&&e.getRootNode&&e.getRootNode();return t&&t.nodeType===11&&t.host?t:null}catch{return null}}function A(e){return e&&(e.nodeType===1&&_.has(e)?y.get(e):((e.nodeType===11||e.nodeType===1)&&e.querySelectorAll&&e.querySelectorAll(`style`).forEach(e=>{_.has(e)&&e.parentNode.replaceChild(y.get(e),e)}),e))}for(let e of[`appendChild`,`insertBefore`,`replaceChild`]){let t=Node.prototype[e];Node.prototype[e]=function(e,...n){let r=A(e),i=t.call(this,r,...n);(r!==e||e&&e.nodeType!==3)&&T(this.ownerDocument||document);let a=k(this);return a&&O(a),e&&r!==e?e:i}}for(let e of[`append`,`prepend`]){let t=Element.prototype[e];t&&(Element.prototype[e]=function(...e){let n=t.apply(this,e.map(e=>typeof e==`string`?e:A(e)));return T(this.ownerDocument||document),n})}function j(e=window){try{return new URLSearchParams(e.location.search).get(`embed`)===`1`&&e.parent!==e}catch{return!1}}var M=`pulzzo.v2.respaldo.`;function N(e=new Date){let t=e=>String(e).padStart(2,`0`);return`${e.getFullYear()}${t(e.getMonth()+1)}${t(e.getDate())}-${t(e.getHours())}${t(e.getMinutes())}${t(e.getSeconds())}`}function P(e){let t=!1;return()=>{if(t)return null;t=!0;try{for(let t=0;t<e.length;t++){let n=e.key(t);if(n&&n.startsWith(M))return n}}catch{}try{let t={};for(let n=0;n<e.length;n++){let r=e.key(n);r==null||r.startsWith(M)||(t[r]=e.getItem(r))}let n=M+N();for(let t=2;e.getItem(n)!=null;t++)n=M+N()+`-`+t;return e.setItem(n,JSON.stringify({creado:new Date().toISOString(),origen:`v2 etapa 4`,datos:t})),n}catch{return null}}}function ee(e){let t=e.localStorage,n=P(t),r=(t,n)=>F(e,{type:`pz-storage-write`,op:t,key:n}),i={getItem(e){return t.getItem(String(e))},setItem(e,i){n(),t.setItem(String(e),String(i)),r(`setItem`,String(e))},removeItem(e){n(),t.removeItem(String(e)),r(`removeItem`,String(e))},clear(){n(),t.clear(),r(`clear`,``)},key(e){return t.key(e)},get length(){return t.length}};Object.defineProperty(e,"localStorage",{configurable:!0,get:()=>i})}function F(e,t){try{e.parent.postMessage(Object.assign({source:`pz-legacy`},t),e.location.origin)}catch{}}function I(e){let t=e.history;for(let n of[`pushState`,`replaceState`])t[n]=function(t,r,i){if(i==null)return;let a;try{a=new URL(String(i),e.location.href)}catch{return}a.origin===e.location.origin&&a.pathname===e.location.pathname&&(R||F(e,{type:`pz-hash`,hash:a.hash,mode:n,view:U(e)}),V(e,a.hash))};let n=Object.getOwnPropertyDescriptor(Location.prototype,`hash`);n&&n.set&&Object.defineProperty(e.location,"hash",{configurable:!0,get(){return n.get.call(this)},set(t){let n=String(t),r=n.startsWith(`#`)||n===``?n:`#`+n;R||F(e,{type:`pz-hash`,hash:r,mode:`hash`,view:U(e)}),V(e,r)}}),H(e)}var L=History.prototype.replaceState,R=!1,z=0;function B(e){try{let t=e.parent;if(!t||t===e)return;let n=t.location.hash;if(e.location.hash===n)return;L.call(e.history,e.history.state,``,e.location.pathname+e.location.search+n)}catch{}}function V(e,t){try{if(e.location.hash===t)return;L.call(e.history,e.history.state,``,e.location.pathname+e.location.search+t)}catch{}}function H(e){let t;try{if(t=e.parent,!t||t===e||t.location.origin!==e.location.origin)return}catch{return}B(e);let n=t=>()=>{B(e),R=!0,clearTimeout(z),z=setTimeout(()=>{R=!1},0);try{let n=t===`hashchange`&&typeof HashChangeEvent==`function`?new HashChangeEvent(`hashchange`):new PopStateEvent(t);e.dispatchEvent(n)}catch{try{e.dispatchEvent(new Event(t))}catch{}}};try{t.addEventListener(`popstate`,n(`popstate`)),t.addEventListener(`hashchange`,n(`hashchange`))}catch{}}function U(e){let t=e.document.querySelector(`.view.active`),n=t?t.id:null;try{if(n===`settings`&&e.PulzzoUsuariosV72&&e.PulzzoUsuariosV72.isUsersMode())return`users`}catch{}return n}function W(e){let t=()=>{let t=e.setView;if(typeof t!=`function`||t.__pzWrapped)return;let n=function(n,r){let i=t.apply(this,arguments);return F(e,{type:`pz-view`,view:U(e),requested:n,ok:i!==!1}),i};n.__pzWrapped=!0;try{e.setView=n}catch{}};t();let n=()=>{t(),e.addEventListener(`load`,t),e.addEventListener(`pulzzo:office-ready`,t),e.setInterval(t,500)};e.document.readyState===`loading`?e.document.addEventListener(`DOMContentLoaded`,n):n()}var G=`#sidebar, #sidebarShade, .main > .topbar, #sidebarTooltip`;function K(e){e.documentElement.classList.add(`pz-embed`);let t=()=>{let t=e.getElementById(`loginView`);t&&(t.style.getPropertyValue(`display`)!==`none`||t.style.getPropertyPriority(`display`)!==`important`)&&t.style.setProperty(`display`,`none`,`important`),e.querySelectorAll(G).forEach(e=>{e.style.getPropertyValue(`visibility`)===`hidden`&&e.style.removeProperty(`visibility`),e.style.getPropertyValue(`opacity`)!==`0`&&e.style.setProperty(`opacity`,`0`,`important`),e.style.getPropertyValue(`pointer-events`)!==`none`&&e.style.setProperty(`pointer-events`,`none`,`important`)})};e.readyState===`loading`?e.addEventListener(`DOMContentLoaded`,t):t(),e.addEventListener(`readystatechange`,t),window.addEventListener(`load`,t),window.setInterval(t,1e3)}function q(e){e.addEventListener(`message`,t=>{if(t.origin!==e.location.origin||t.source!==e.parent)return;let n=t.data||{};if(n.type===`pz-backdrop-click`){let t=e.document.getElementById(`modalBackdrop`);t&&t.classList.contains(`show`)&&t.click()}else if(n.type===`pz-scroll`)e.scrollBy({left:Number(n.dx)||0,top:Number(n.dy)||0});else if((n.type===`pz-nav`||n.type===`pz-set-view`)&&B(e),n.type===`pz-nav`){let b0=U(e),t=[...e.document.querySelectorAll(`#nav .nav-btn`)].find(e=>e.dataset.id===n.view);t?t.click():typeof e.setView==`function`&&e.setView(n.view),n.view!==b0&&(()=>{try{e.scrollTo(0,0)}catch{}let s=e.document.scrollingElement;s&&(s.scrollTop=0)})(),F(e,{type:`pz-view`,view:U(e),requested:n.view,ok:!0})}else n.type===`pz-copy-window`?(()=>{try{if(n.filters&&typeof queueFilters!==`undefined`){for(let k of [`documents`,`corrections`]){if(n.filters[k]&&queueFilters[k])Object.assign(queueFilters[k],n.filters[k]);}}if((n.view===`documents`||n.view===`corrections`)&&typeof setView===`function`&&U(e)!==n.view)e.setView(n.view);else if((n.view===`documents`||n.view===`corrections`)){if(n.view===`documents`&&typeof renderDocuments===`function`)renderDocuments();else if(n.view===`corrections`&&typeof renderCorrections===`function`)renderCorrections();else if(typeof renderQueueBody===`function`)renderQueueBody(n.view);}if(n.action===`review`&&typeof openDocumentReview===`function`){let o=()=>openDocumentReview(n.kind,n.entityId,n.docId??null,n.attachmentIndex??null,n.correctionId??null);(n.pointer||n.scripted)?J(e,o):o();}}catch(x){}})():n.type===`pz-open-record`?F(e,{type:`pz-record-opened`,ok:!!(()=>{let w;try{w=e.currentView}catch{}let had=w===`logs`;if(had){try{delete e.currentView}catch{}}try{return n.pointer?J(e,()=>Y(e,n)):Y(e,n)}finally{if(had){try{e.currentView=w}catch{}}}})(),view:U(e),kind:n.kind,id:n.id,from:n.from}):n.type===`pz-set-view`&&typeof e.setView==`function`&&(U(e)!==n.view&&(e.setView(n.view),(()=>{try{e.scrollTo(0,0)}catch{}let s=e.document.scrollingElement;s&&(s.scrollTop=0)})()),F(e,{type:`pz-view`,view:U(e),requested:n.view,ok:!0}))})}function J(e,t){let n=e.HTMLElement&&e.HTMLElement.prototype,r=n&&n.focus;if(!r)return t();n.focus=function(e){return r.call(this,Object.assign({},e||{},{focusVisible:!1}))};try{return t()}finally{n.focus=r}}function Y(e,t){let n=t.kind===`provider`?`provider`:t.kind===`patient`?`patient`:``,r=String(t.id||``);if(!n||!r)return!1;if(t.from===`history`){if(typeof e.historyTarget!=`function`)return!1;let n=e.historyTarget({entity:r,entityKind:t.entityKind||``});return n?(n.kind===`patient`?(setView(`patients`),selectedPatientId=n.ref,patientRequestMode=`detail`,patientTab=`resumen`,renderPatients()):(selectedProviderId=n.ref,providerTab=`resumen`,providerOriginView=providerViewFor(n.record),setView(providerOriginView,{providerDetail:!0})),operationalReturnContext={view:`history`,focus:`historySearch`,kind:n.kind,ref:n.ref},n.kind===`patient`?(renderPatients(),$(`#patientDetail`)?.setAttribute(`tabindex`,`-1`),$(`#patientDetail`)?.focus({preventScroll:!0})):(renderProviders(),providerElement(`providerDetail`)?.focus({preventScroll:!0})),!0):!1}if(t.from===`offers`){if(n!==`patient`||typeof openOffer!=`function`)return!1;if(typeof db===`undefined`||!(db.patients||[]).some(p=>p.id===r))return!1;openOffer(r,{view:`offers`,focus:`offersSearch`,kind:`patient`,ref:r});return!0}if(t.from===`providerRequests`){if(n!==`provider`||typeof openProviderProfile!=`function`)return!1;if(typeof db===`undefined`||!(db.providers||[]).some(p=>p.id===r))return!1;return openProviderProfile(r,`providerRequests`)!==!1}if(t.from===`providers`){if(n!==`provider`||typeof openProviderProfile!=`function`)return!1;if(typeof db===`undefined`||!(db.providers||[]).some(p=>p.id===r))return!1;return openProviderProfile(r,`providers`)!==!1}if(t.from===`patients`){if(n!==`patient`||typeof openPatientRequestDetail!=`function`)return!1;if(typeof db===`undefined`||!(db.patients||[]).some(p=>p.id===r))return!1;if(typeof setView==`function`&&U(e)!==`patients`)setView(`patients`);return openPatientRequestDetail(r)!==!1}return typeof e.openDashboardRecord==`function`&&e.openDashboardRecord(n,r)!==!1}function X(e){let t=e.document,n=()=>{let n=t.getElementById(`loginView`);n&&!n.classList.contains(`hidden`)&&F(e,{type:`pz-logged-out`})},r=()=>{let e=t.getElementById(`loginView`);e&&new MutationObserver(n).observe(e,{attributes:!0,attributeFilter:[`class`]})};t.readyState===`loading`?t.addEventListener(`DOMContentLoaded`,r):r()}function Z(e){let t;try{t=e.parent.document.documentElement}catch{return}let n=()=>{let n=t.getAttribute(`data-pz-theme`)===`dark`,r=e.document.documentElement;n&&r.getAttribute(`data-pz-theme`)!==`dark`&&r.setAttribute(`data-pz-theme`,`dark`),!n&&r.hasAttribute(`data-pz-theme`)&&r.removeAttribute(`data-pz-theme`)};n(),new MutationObserver(n).observe(t,{attributes:!0,attributeFilter:[`data-pz-theme`]})}function te(e){let t=e.document,n;try{n=e.parent.document.getElementById(`appView`)}catch{return}if(!n)return;let r=()=>{let r=t.getElementById(`appView`),i=t.getElementById(`sidebarToggle`);if(!r||!i||e.innerWidth<=820)return;let a=n.classList.contains(`sidebar-collapsed`);r.classList.contains(`sidebar-collapsed`)!==a&&i.click()},i=()=>{r(),new MutationObserver(r).observe(n,{attributes:!0,attributeFilter:[`class`]}),e.addEventListener(`resize`,r)};t.readyState===`loading`?t.addEventListener(`DOMContentLoaded`,i):i()}function ne(e){let t=e.document,n=null,xo=()=>{let o=!1;try{let m=t.getElementById(`modalBackdrop`);o=!!m&&m.classList.contains(`show`)}catch{}if(!o){try{for(let d of t.querySelectorAll(`dialog[open]`)){if(d.matches(`:modal`)){o=!0;break}}}catch{}}if(!o){try{for(let h of t.querySelectorAll(`*`)){let sr=h.shadowRoot;if(!sr)continue;for(let d of sr.querySelectorAll(`dialog[open]`)){if(d.matches(`:modal`)){o=!0;break}}if(o)break}}catch{}}if(!o){try{for(let u of t.querySelectorAll(`.sx-overlay,.sx-confirm-wrap[data-open="1"]`)){if(u.getClientRects().length){o=!0;break}}}catch{}}return o},r=()=>{let i=xo();i!==n&&(n=i,F(e,{type:`pz-overlay`,open:i}))},so=new WeakSet,ws=()=>{try{for(let h of t.querySelectorAll(`*`)){let sr=h.shadowRoot;if(sr&&!so.has(sr)){so.add(sr);new MutationObserver(r).observe(sr,{childList:!0,subtree:!0,attributes:!0,attributeFilter:[`class`,`open`,`data-open`]})}}}catch{}},i=()=>{ws();r();new MutationObserver(()=>{ws();r()}).observe(t.documentElement,{childList:!0,subtree:!0,attributes:!0,attributeFilter:[`class`,`open`,`data-open`]})};t.readyState===`loading`?t.addEventListener(`DOMContentLoaded`,i):i()}function oe(e){let t=e.document,n=null,r=()=>{let r=U(e),i=null;try{i=typeof providerMode===`undefined`?null:providerMode}catch{}let dd=!1;try{let q=e.document.getElementById(`providerRequests`);dd=!!(q&&q.firstElementChild&&q.firstElementChild.classList.contains(`provider-detail-view`))}catch{}let pd=!1;try{let q=e.document.getElementById(`patients`);pd=!!(q&&q.firstElementChild&&(q.firstElementChild.classList.contains(`patient-request-detail-view`)||!!q.querySelector(`:scope > .patient-request-detail-view`)))}catch{}let vd=!1;try{let q=e.document.getElementById(`providers`);vd=!!(q&&q.firstElementChild&&q.firstElementChild.classList.contains(`provider-detail-view`))}catch{}let dt,wv;if(r===`providerRequests`||r===`providers`||r===`patients`){wv=r;dt=r===`providerRequests`?(dd||i===`detail`):r===`providers`?(vd||i===`detail`):pd}else if(dd){wv=`providerRequests`;dt=!0}else if(pd){wv=`patients`;dt=!0}else if(vd){wv=`providers`;dt=!0}else{wv=r;dt=!1}let fb=null;try{let q=e.document.getElementById(`providerRequests`),ae=e.document.activeElement;if(!dt&&q&&ae&&ae.matches&&ae.matches(`button[data-provider-id]`)&&q.contains(ae))fb=ae.dataset.providerId}catch{}try{let q=e.document.getElementById(`providers`),ae=e.document.activeElement;if(!dt&&!fb&&q&&ae&&ae.matches&&ae.matches(`button[data-provider-id]`)&&q.contains(ae))fb=ae.dataset.providerId}catch{}try{let q=e.document.getElementById(`patients`),ae=e.document.activeElement;if(!dt&&!fb&&q&&ae&&ae.matches&&q.contains(ae)){let b=ae.matches(`button.patient-request-open`)?ae:ae.closest(`.pz-dt-row[data-id]`);if(b)fb=`patient:`+(b.dataset.id||``)}}catch{}let a=r+`|`+dt+`|`+fb;a!==n&&(n=a,F(e,{type:`pz-list-detail`,view:wv,detail:dt,focus:fb}))},i=()=>{r();let e=new MutationObserver(r);e.observe(t.documentElement,{childList:!0,subtree:!0,attributes:!0,attributeFilter:[`class`]})};t.addEventListener(`focusin`,r,!0);t.addEventListener(`focusout`,()=>setTimeout(r,0),!0);t.readyState===`loading`?t.addEventListener(`DOMContentLoaded`,i):i()}let rq=new WeakMap();function rf(e){let t;try{t=e.parent;if(!t||t===e||t.location.origin!==e.location.origin)return}catch{return}let n=e.location.origin,r=String(e.location.pathname).replace(/[^/]*$/,``),i=String(t.location.pathname).replace(/[^/]*$/,``).replace(/v2\/$/,``);if(r===i)return;let a=n+r,o=n+i,fx=s=>{s=String(s);return s.indexOf(a)===0?o+s.slice(a.length):s},up=(()=>{let t=r.split(`/`).filter(Boolean),n=i.split(`/`).filter(Boolean),k=0;while(k<t.length&&k<n.length&&t[k]===n[k])k++;return `../`.repeat(t.length-k)+n.slice(k).map(e=>e+`/`).join(``)})();let wr=()=>{let p=e.PulzzoV1;if(!p||p.__pzRef)return;p.__pzRef=!0;if(typeof p.qrSvg==`function`){let q=p.qrSvg;p.qrSvg=function(t){return q.call(this,fx(t))}}if(typeof p.downloadDoctorQr==`function`){let q=p.downloadDoctorQr;p.downloadDoctorQr=function(t){let s=p.referralUrl;if(typeof s!=`function`)return q.apply(this,arguments);p.referralUrl=function(t){return fx(s.call(this,t))};try{return q.apply(this,arguments)}finally{p.referralUrl=s}}}};let c=()=>{wr();for(let l of e.document.querySelectorAll(`.v1-referral`)){for(let u of l.querySelectorAll(`a[href]`)){let d=u.getAttribute(`href`)||``;if(u.textContent.indexOf(a)===0){let p=fx(u.textContent);u.textContent!==p&&(u.textContent=p)}if(!/^[a-z][a-z0-9+.-]*:|^\/|^#/i.test(d)){let h=up+d.replace(/^(\.\.\/)+/,``);d!==h&&u.setAttribute(`href`,h)}}let sv=l.querySelector(`.v1-qr svg`),an=l.querySelector(`a`);if(sv&&an&&e.PulzzoV1&&typeof e.PulzzoV1.qrSvg==`function`){let f=an.textContent.trim();if(rq.get(sv)!==f){let p=null;try{p=e.PulzzoV1.qrSvg(f)}catch{}if(p){let h=e.document.createElement(`div`);h.innerHTML=p;let m=h.querySelector(`svg`);if(m){rq.set(m,f);sv.replaceWith(m)}}}}}};c();new MutationObserver(c).observe(e.document.documentElement,{childList:!0,subtree:!0})}function re(e=window){return j(e)?(ee(e),I(e),K(e.document),W(e),q(e),X(e),Z(e),te(e),ne(e),oe(e),rf(e),!0):!1}const __pzReports=(()=>{
// Reportes incrustados de la copia (Buró › «Reporte de crédito» y «Loan Amount Estimator»).
// Son documentos HTML completos que la versión actual muestra con <iframe srcdoc="…">. Un iframe srcdoc hereda la CSP de
// la página que lo contiene; la copia de v2 lleva `style-src 'self'` (sin 'unsafe-inline'), así que el navegador descartaba
// su <style> y todos sus style="…": el reporte salía en Times por defecto, sin formato. Aquí, cuando el iframe termina de
// cargar, se hace con CSSOM lo mismo que hace el puente CSP con el resto de la copia (las hojas construidas y
// element.style.setProperty no pasan por style-src): el texto del <style> se adopta como hoja, los style="…" pasan a CSSOM
// y las fuentes de marca salen de v2/fonts (el @import de Google Fonts, que la CSP bloquea, se sustituye por @font-face propios).
// No cambia el contenido del reporte ni sus datos.

// «a:b;c:var(--x);d:url(data:…;base64,…)» → [[nombre, valor, prioridad]…] (respeta paréntesis y comillas).
function declarations(css) {
  const out = [];
  let depth = 0, quote = '', cur = '';
  const flush = () => {
    const i = cur.indexOf(':');
    if (i > 0) {
      let value = cur.slice(i + 1).trim(), priority = '';
      const m = /\s*!\s*important\s*$/i.exec(value);
      if (m) { priority = 'important'; value = value.slice(0, m.index).trim(); }
      out.push([cur.slice(0, i).trim(), value, priority]);
    }
    cur = '';
  };
  for (const ch of String(css)) {
    if (quote) { cur += ch; if (ch === quote) quote = ''; continue; }
    if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue; }
    if (ch === '(') depth++;
    if (ch === ')') depth = Math.max(0, depth - 1);
    if (ch === ';' && depth === 0) { flush(); continue; }
    cur += ch;
  }
  flush();
  return out;
}

function installReportFrames(doc, baseUrl) {
  let fontCss = null;
  const loadFonts = () => {
    if (fontCss) return fontCss;
    fontCss = Promise.resolve()
      .then(() => fetch(new URL('../fonts/fonts.css', baseUrl).href))
      .then((r) => (r.ok ? r.text() : ''))
      .then((t) => t.replace(/url\(\.\/([^)]+)\)/g, (m, f) => 'url(' + new URL('../fonts/' + f, baseUrl).href + ')'))
      .catch(() => '');
    return fontCss;
  };

  const style = (frame) => {
    let d, w;
    try { d = frame.contentDocument; w = frame.contentWindow; } catch (_) { return; }
    if (!d || !w || !d.documentElement || !d.body || !d.body.children.length) return;
    if (d.documentElement.hasAttribute('data-pz-framed')) return;
    d.documentElement.setAttribute('data-pz-framed', '1');
    const sheets = [];
    d.querySelectorAll('style').forEach((st) => {
      try {
        const sh = new w.CSSStyleSheet();
        sh.replaceSync(String(st.textContent || '').replace(/@import\s+(?:url\([^)]*\)|'[^']*'|"[^"]*")[^;]*;/gi, ''));
        sheets.push(sh);
      } catch (_) { /* hoja no válida: igual que el navegador */ }
    });
    d.adoptedStyleSheets = [...d.adoptedStyleSheets, ...sheets];
    d.querySelectorAll('[style]').forEach((el) => {
      const css = el.getAttribute('style') || '';
      el.removeAttribute('style');
      for (const [name, value, priority] of declarations(css)) {
        try { el.style.setProperty(name, value, priority); } catch (_) { /* declaración no válida: igual que el navegador */ }
      }
    });
    loadFonts().then((css) => {
      if (!css || !d.defaultView) return;
      try { const fs = new w.CSSStyleSheet(); fs.replaceSync(css); d.adoptedStyleSheets = [...d.adoptedStyleSheets, fs]; } catch (_) { /* sin fuentes */ }
    });
  };

  const isReportFrame = (n) => n && n.tagName === 'IFRAME' && n.hasAttribute('srcdoc');
  // Modo noche dentro del reporte: el documento srcdoc sigue el tema del documento que lo contiene (v2 · Buró).
  const syncTheme = (frame) => {
    let d;
    try { d = frame.contentDocument; } catch (_) { return; }
    if (!d || !d.documentElement) return;
    const dark = doc.documentElement.getAttribute('data-pz-theme') === 'dark';
    if (dark) d.documentElement.setAttribute('data-pz-theme', 'dark');
    else d.documentElement.removeAttribute('data-pz-theme');
  };
  const syncAllThemes = () => doc.querySelectorAll('iframe[srcdoc]').forEach(syncTheme);
  try { new MutationObserver(syncAllThemes).observe(doc.documentElement, { attributes: true, attributeFilter: ['data-pz-theme'] }); } catch (_) { /* sin observador */ }
  doc.addEventListener('load', (e) => { if (isReportFrame(e.target)) { style(e.target); syncTheme(e.target); } }, true);
  doc.querySelectorAll('iframe[srcdoc]').forEach(style);
  syncAllThemes();
}

return installReportFrames;
})();
{let __pzS=document.currentScript&&document.currentScript.src;if(__pzS){if(/\/backoffice\.html$/.test(window.location.pathname)){let __pzL=document.createElement(`script`);__pzL.src=new URL(`pz-lexical.js`,__pzS).href;document.head.appendChild(__pzL)}__pzReports(document,__pzS)}}
re(),g(),s(document);function Q(){document.querySelectorAll(`[data-pz-style-static]`).forEach(e=>{let t=e.getAttribute(`data-pz-style-static`)||``;e.removeAttribute(`data-pz-style-static`),e.setAttribute(`data-pz-style`,`static`),e.setAttribute(`data-pz-style-css`,t)}),m(document)}if(document.readyState===`loading`?document.addEventListener(`DOMContentLoaded`,Q):Q(),!new URLSearchParams(window.location.search).has(`embed`)||window.parent===window)try{P(window.localStorage)()}catch{}})();