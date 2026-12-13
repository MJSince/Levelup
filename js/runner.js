let w, ready;
const spawn = () => { w = new Worker("js/worker.js"); ready = new Promise(r => (w.onmessage = () => r())); };
spawn(); // start loading Python as soon as the site opens
export async function run(code, test) {
  await ready;
  return new Promise(res => {
    const t = setTimeout(() => { w.terminate(); spawn(); res({ ok: false, out: "", err: "⏱ Your code ran too long. Check for an infinite loop." }); }, 8000);
    w.onmessage = e => { clearTimeout(t); res(e.data); };
    w.postMessage({ code, test });
  });
}
