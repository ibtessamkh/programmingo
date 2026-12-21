// Runs learner code in a Web Worker so a bad loop cannot freeze the page.
const PY = 'https://cdn.jsdelivr.net/pyodide/v0.28.0/full/';
const jsWorker = `onmessage = async ({ data: { code, exprs } }) => {
  const out = [];
  const show = v => typeof v === 'string' ? v : JSON.stringify(v) ?? String(v);
  console.log = (...a) => out.push(a.map(show).join(' '));
  try {
    const fn = new Function(code + '\\n;return [' + exprs.map(e => '() => (' + e + ')').join(',') + '];');
    const values = fn().map(f => { try { return JSON.stringify(f()) ?? 'undefined'; } catch (e) { return 'Error: ' + e.message; } });
    await new Promise(r => setTimeout(r, 30));
    postMessage({ out: out.join('\\n'), values });
  } catch (e) { postMessage({ out: out.join('\\n'), error: String(e) }); }
};`;
const pyWorker = `importScripts('${PY}pyodide.js');
const ready = loadPyodide({ indexURL: '${PY}' });
const harness = \`
import io, json, contextlib
def _run(code, exprs):
    env, buf, values, error = {}, io.StringIO(), [], None
    with contextlib.redirect_stdout(buf):
        try:
            exec(code, env)
            for e in json.loads(exprs):
                try: values.append(json.dumps(eval(e, env), separators=(",", ":")))
                except Exception as x: values.append("Error: " + str(x))
        except BaseException as x:
            error = type(x).__name__ + ": " + str(x)
    return json.dumps({"out": buf.getvalue().rstrip(), "values": values, "error": error})
\`;
onmessage = async ({ data: { code, exprs } }) => {
  try {
    const py = await ready; py.runPython(harness); postMessage({ ready: true });
    postMessage(JSON.parse(py.globals.get('_run')(code, JSON.stringify(exprs))));
  } catch (e) { postMessage({ out: '', error: 'Could not run Python: ' + e.message }); }
};`;

export function run(lang, code, exprs) {
  const url = URL.createObjectURL(new Blob([lang === 'python' ? pyWorker : jsWorker], { type: 'text/javascript' }));
  const w = new Worker(url);
  return new Promise(resolve => {
    let timer;
    const end = r => { clearTimeout(timer); w.terminate(); URL.revokeObjectURL(url); resolve(r); };
    const limit = ms => { clearTimeout(timer); timer = setTimeout(() => end({ out: '', error: 'Time limit reached. Check for an endless loop or your connection.' }), ms); };
    limit(lang === 'python' ? 90000 : 4000);
    w.onmessage = e => e.data.ready ? limit(6000) : end(e.data);
    w.onerror = e => end({ out: '', error: e.message || 'Could not run the code.' });
    w.postMessage({ code, exprs });
  });
}

// Key order must not matter when comparing answers.
const canon = v => Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, canon(v[k])])) : v;
const same = (json, expected) => { try { return JSON.stringify(canon(JSON.parse(json))) === JSON.stringify(canon(expected)); } catch { return false; } };

function webChecks(code, checks) {
  const doc = new DOMParser().parseFromString(code, 'text/html');
  // the preview frame is sandboxed without scripts; styles are read from a parsed copy
  const sheet = new CSSStyleSheet();
  sheet.replaceSync([...doc.querySelectorAll('style')].map(s => s.textContent).join('\n'));
  const rules = [];
  const walk = list => { for (const r of list) { if (r.selectorText) rules.push(r); if (r.cssRules) walk(r.cssRules); } };
  walk(sheet.cssRules);
  const match = (el, sel) => { try { return el.matches(sel); } catch { return false; } };
  return checks.map(([label, sel, prop]) => {
    let ok;
    if (sel === '@media') ok = [...sheet.cssRules].some(r => r instanceof CSSMediaRule && r.cssRules.length);
    else if (sel === ':hover') ok = rules.some(r => r.selectorText.includes(':hover') && r.style.length);
    else {
      const els = [...doc.querySelectorAll(sel)];
      const [name, value] = (prop || '').split(':');
      ok = !prop ? els.length > 0 : els.some(el => rules.some(r => match(el, r.selectorText) && (value ? r.style.getPropertyValue(name) === value : r.style.getPropertyValue(name))) || el.style.getPropertyValue(name));
    }
    return { label, ok };
  });
}

export async function checkProject(lang, project, code) {
  if (lang === 'web') return { results: webChecks(code, project.checks) };
  if (lang === 'java') {
    const bare = code.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    const count = c => bare.split(c).length - 1;
    return { results: [{ label: 'Brackets are balanced', ok: count('{') === count('}') && count('(') === count(')') },
      ...project.checks.map(([label, re]) => ({ label, ok: new RegExp(re).test(bare) }))] };
  }
  const exprs = project.checks.filter(c => c[0] !== '@out').map(c => c[0]);
  const r = await run(lang, code, exprs);
  let n = 0;
  return { out: r.out, error: r.error, results: project.checks.map(([e, want]) => {
    if (e === '@out') return { label: 'Output matches the brief', ok: !r.error && r.out.trim() === want };
    const got = r.values?.[n++];
    return { label: `${e.length > 45 ? 'Account behaves as described' : e} → ${JSON.stringify(want)}`, ok: !r.error && same(got, want) };
  }) };
}
