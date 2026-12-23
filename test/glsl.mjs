// Runs the part of GLSL our shaders are written in as plain JavaScript, so a
// test can ask what a shader does and not only which words are in it.
// Numbers are numbers, vectors arrays, matrices arrays of columns.
const TYPE = /^(void|bool|int|float|vec[234]|mat[234])$/
const word = /\s*(\d+\.?\d*(?:e[+-]?\d+)?|\.\d+|\w+|<<|>>|[<>=!]=|&&|\|\||[-+*/]=|\+\+|--|[^\s\w])/y

const each = (f,a,b) => Array.isArray(a) ? a.map((x,i) => each(f,x,Array.isArray(b) ? b[i] : b)) :
  Array.isArray(b) ? b.map(y => each(f,a,y)) : f(a,b)
const dot = (a,b) => a.reduce((s,x,i) => s+x*b[i],0)
const letters = s => [...s].map(c => Math.max('xyzw'.indexOf(c),'rgba'.indexOf(c)))
const copy = v => Array.isArray(v) ? v.map(copy) : v
const clamp = (x,a,b) => Math.min(b,Math.max(a,x))
// A function of numbers, taken letter by letter over any vectors given.
const over = f => (...a) => {
  const n = a.find(Array.isArray)?.length
  return n ? Array.from({length:n},(_,i) => f(...a.map(x => Array.isArray(x) ? x[i] : x))) : f(...a)
}
const built = {
  dot,length:a => Math.hypot(...a),normalize:a => a.map(x => x/Math.hypot(...a)),
  cross:([a,b,c],[x,y,z]) => [b*z-c*y,c*x-a*z,a*y-b*x],
  abs:over(Math.abs),floor:over(Math.floor),fract:over(x => x-Math.floor(x)),min:over(Math.min),max:over(Math.max),
  clamp:over(clamp),mix:over((a,b,t) => a+(b-a)*t),step:over((e,x) => +(x >= e)),
  smoothstep:over((a,b,x) => { const t = clamp((x-a)/(b-a),0,1); return t*t*(3-2*t) }),
  sin:over(Math.sin),cos:over(Math.cos),sqrt:over(Math.sqrt),log2:over(Math.log2)
}
const run = {
  add:(a,b) => each((x,y) => x+y,a,b),
  sub:(a,b) => each((x,y) => x-y,a,b),
  div:(a,b) => each((x,y) => x/y,a,b),
  mul:(a,b) => {
    const left = Array.isArray(a?.[0]), right = Array.isArray(b?.[0])
    if (left && right) return b.map(c => run.mul(a,c))
    if (left && Array.isArray(b)) return a[0].map((_,r) => a.reduce((s,c,k) => s+c[r]*b[k],0))
    if (right && Array.isArray(a)) return b.map(c => dot(a,c))
    return each((x,y) => x*y,a,b)
  },
  neg:a => each((x,y) => x*y,a,-1),
  copy,
  get:(v,s) => { const i = letters(s); return i.length === 1 ? v[i[0]] : i.map(k => v[k]) },
  set:(v,s,x) => { const i = letters(s); i.forEach((k,n) => { v[k] = i.length === 1 ? x : x[n] }) },
  make:(type,...a) => {
    const n = +type.at(-1), f = a.flat(2)
    if (type.startsWith('vec')) return f.length === 1 ? Array(n).fill(f[0]) : f.slice(0,n)
    if (type.startsWith('mat')) return Array.from({length:n},(_,c) => f.length === 1 ? Array.from({length:n},(_,r) => r === c ? f[0] : 0) : f.slice(c*n,c*n+n))
    return type === 'int' ? Math.trunc(a[0]) : Number(a[0])
  },
  zero:(type,n) => {
    if (n) return Array.from({length:n},() => run.zero(type))
    const k = +type.at(-1)
    return type.startsWith('vec') ? Array(k).fill(0) : type.startsWith('mat') ? Array.from({length:k},() => Array(k).fill(0)) : 0
  }
}
const named = {'+':'add','-':'sub','*':'mul','/':'div'}
const ranks = [['||'],['&&'],['|'],['&'],['==','!='],['<','>','<=','>='],['<<','>>'],['+','-'],['*','/','%']]

// global: functions and constants; body: the statements to run. Gives a
// function of one object that holds what the body reads and is written what
// it sets; it returns false if the body discards.
export function glsl(global,body) {
  const functions = {}
  let words = [], p = 0, scopes = [{}]
  const read = source => {
    const plain = source.replace(/\/\/.*|\/\*[^]*?\*\/|^\s*#.*$/gm,'').trimEnd()
    words = []
    p = word.lastIndex = 0
    while (word.lastIndex < plain.length) words.push(word.exec(plain)[1])
  }
  const peek = (k = 0) => words[p+k], next = () => words[p++]
  const take = w => {
    if (peek() !== w) throw new Error(`${w} wanted at: ${words.slice(Math.max(0,p-6),p+6).join(' ')}`)
    p++
  }
  const declare = (name,type) => {
    if (scopes.at(-1)[name]) throw new Error(`'${name}' : redefinition`)
    scopes.at(-1)[name] = type
  }
  const list = () => {
    const l = []
    while (peek() !== ')') { l.push(choice()); if (peek() === ',') p++ }
    p++
    return l
  }
  // Expressions: {js, int (whole numbers divide whole), of and part (what a swizzle is of)}.
  function first() {
    const w = next()
    if (w === '(') { const e = choice(); take(')'); return {...e,js:`(${e.js})`} }
    if (/^[\d.]/.test(w)) return {js:String(Number(w)),int:/^\d+$/.test(w)}
    if (TYPE.test(w)) {
      if (peek() === '[') {
        while (next() !== ']');
        take('(')
        return {js:`[${list().map(a => `$.copy(${a.js})`)}]`}
      }
      take('(')
      return {js:`$.make('${w}',${list().map(a => a.js)})`,int:w === 'int'}
    }
    if (peek() !== '(') {
      const type = scopes.findLast(s => s[w])?.[w]
      return type ? {js:'$'+w,int:type === 'int'} : {js:'io.'+w,int:w === 'gl_VertexID'}
    }
    p++
    const args = list(), own = functions[w]
    if (!own) return {js:`(io.${w}??built.${w})(${args.map(a => a.js)})`}
    // What a function writes to its arguments comes back as a list.
    const back = own.map((out,i) => out ? `${args[i].js}=r[${own.slice(0,i).filter(Boolean).length}]` : '').filter(Boolean)
    const call = `$${w}(${args.map(a => a.js)})`
    return {js:back.length ? `(r=>{${back.join(';')}})(${call})` : call}
  }
  function atom() {
    if (peek() === '-') { p++; const a = atom(); return {js:`$.neg(${a.js})`,int:a.int} }
    if (peek() === '!') { p++; return {js:'!'+atom().js} }
    let e = first()
    for (;;) {
      if (peek() === '[') { p++; const i = choice(); take(']'); e = {js:`${e.js}[${i.js}]`} }
      else if (peek() === '.') { p++; const part = next(); e = {js:`$.get(${e.js},'${part}')`,of:e.js,part} }
      else return e
    }
  }
  function level(k = 0) {
    if (k === ranks.length) return atom()
    let a = level(k+1)
    while (ranks[k].includes(peek())) {
      const o = next(), b = level(k+1), int = a.int && b.int
      const js = int && o === '/' ? `Math.trunc(${a.js}/${b.js})` : named[o] ? `$.${named[o]}(${a.js},${b.js})` : `(${a.js}${o}${b.js})`
      a = {js,int}
    }
    return a
  }
  function choice() {
    const a = level()
    if (peek() !== '?') return a
    p++
    const b = choice()
    take(':')
    const c = choice()
    return {js:`(${a.js}?${b.js}:${c.js})`,int:b.int && c.int}
  }
  function assign() {
    const a = atom()
    if (peek() === '++' || peek() === '--') return a.js+next()
    if (!/^[-+*/]?=$/.test(peek())) return a.js
    const o = next(), b = choice().js, value = o === '=' ? `$.copy(${b})` : `$.${named[o[0]]}(${a.js},${b})`
    return a.part ? `$.set(${a.of},'${a.part}',${value})` : `${a.js}=${value}`
  }
  function variables() {
    if (peek() === 'const') p++
    const type = next(), out = []
    do {
      if (peek() === ',') p++
      const name = next()
      let value = `$.zero('${type}')`
      if (peek() === '[') { p++; value = `$.zero('${type}',${choice().js})`; take(']') }
      if (peek() === '=') { p++; value = `$.copy(${choice().js})` }
      declare(name,type)
      out.push(`$${name}=${value}`)
    } while (peek() === ',')
    return 'let '+out
  }
  function statement() {
    const w = peek()
    if (w === ';') { p++; return ';' }
    if (w === '{') {
      p++
      scopes.push({})
      let s = ''
      while (peek() !== '}') s += statement()
      p++
      scopes.pop()
      return `{${s}}`
    }
    if (w === 'if') {
      p++
      take('(')
      const c = choice().js
      take(')')
      const s = `if(${c}){${statement()}}`
      if (peek() !== 'else') return s
      p++
      return `${s}else{${statement()}}`
    }
    if (w === 'for') {
      p++
      scopes.push({})
      take('(')
      const a = variables()
      take(';')
      const b = choice().js
      take(';')
      const c = assign()
      take(')')
      const s = `for(${a};${b};${c}){${statement()}}`
      scopes.pop()
      return s
    }
    let s
    if (w === 'discard') { p++; s = 'return false' }
    else if (w === 'return') { p++; s = 'return '+(peek() === ';' ? '' : choice().js) }
    else s = w === 'const' || TYPE.test(w) && /^[a-z_]/i.test(peek(1)) ? variables() : assign()
    take(';')
    return s+';'
  }
  let js = 'let io;'
  read(global)
  while (p < words.length) {
    if (peek(2) !== '(') { js += variables()+';'; take(';'); continue }
    p++
    const name = next(), names = [], outs = [], kinds = []
    take('(')
    scopes.push({})
    while (peek() !== ')') {
      const out = peek() === 'out'
      if (out || peek() === 'in') p++
      const type = next(), arg = next()
      declare(arg,type)
      names.push('$'+arg)
      kinds.push(type)
      outs.push(out)
      if (peek() === ',') p++
    }
    p++
    functions[name] = outs
    let s = names.map((n,i) => outs[i] ? `${n}=$.zero('${kinds[i]}');` : '').join('')
    s += statement()
    scopes.pop()
    js += `const $${name}=(${names})=>{${s}${outs.includes(true) ? `return[${names.filter((_,i) => outs[i])}]` : ''}};`
  }
  scopes = [scopes[0],{}]
  read(body)
  js += 'return given=>{io=given;'
  while (p < words.length) js += statement()
  return new Function('$','built',js+'return true}')(run,built)
}
