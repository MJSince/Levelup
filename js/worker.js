// Runs Python (Pyodide) off the main thread so an infinite loop can be killed safely.
importScripts("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js");
const boot = loadPyodide().then(p => { postMessage({ ready: true }); return p; });
const trim = m => { const i = m.indexOf('File "<exec>"'); return (i >= 0 ? m.slice(i) : m).trim(); };
onmessage = async ({ data: { code, test } }) => {
  const py = await boot;
  let out = "";
  py.setStdout({ batched: s => (out += s + "\n") });
  py.setStderr({ batched: s => (out += s + "\n") });
  const ns = py.globals.get("dict")();
  try { await py.runPythonAsync(code, { globals: ns }); }
  catch (e) { return postMessage({ ok: false, out, err: trim(e.message) }); }
  if (!test) return postMessage({ ok: true, out });
  try {
    ns.set("out", out); ns.set("src", code);   // tests can read printed output and the source text
    await py.runPythonAsync(test, { globals: ns });
    postMessage({ ok: true, out });
  } catch (e) {
    const last = e.message.trim().split("\n").pop();
    postMessage({ ok: false, out, fail: last.replace("AssertionError: ", "Not quite: ") });
  }
};
