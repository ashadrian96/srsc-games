/* PoseCam: shared webcam body tracking for SRSC camera games.
   - Shows the webcam as a mirrored <video> (like a mirror, so left is left).
   - Body tracking (MediaPipe Pose, up to 2 players) runs in a background worker on the CPU,
     about 12-20 times a second, so the game itself stays smooth. Falls back to the page thread
     on old browsers. The camera picture never leaves the computer.
   Usage:
     PoseCam.start({video, players:2, onPoses(list, t)})  -> Promise (rejects if no camera)
       list = array of poses, left-most first; each pose = 33 points {x,y,v} in 0..1 of the
       MIRRORED picture (x already flipped), so they match what the children see.
     PoseCam.toScreen(p, el) -> {x,y} pixels inside el (the <video> uses object-fit:cover)
     PoseCam.stop()
   Landmark numbers: 0 nose, 2/5 eyes, 7/8 ears, 9/10 mouth, 11/12 shoulders, 13/14 elbows,
   15/16 wrists, 19/20 index fingers, 23/24 hips, 25/26 knees. (Left/right are the child's own.) */
(function () {
  const ME = document.currentScript && document.currentScript.src;
  const WORKER = new URL('../pj-badminton/pose-worker.js', ME || location.href).href;
  const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
  const MODEL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';
  const S = { on: false, video: null, stream: null, worker: null, lm: null, busy: false, nextAt: 0, hz: 20, cb: null, last: -1, raf: 0, players: 2 };

  function mirror(lms) {
    const out = [];
    for (const p of lms || []) {
      const q = p.map(k => ({ x: 1 - k.x, y: k.y, v: k.visibility == null ? 1 : k.visibility }));
      const cx = (q[11].x + q[12].x) / 2;
      out.push({ pts: q, cx, size: Math.abs(q[11].x - q[12].x) });
    }
    out.sort((a, b) => b.size - a.size);                 // biggest (nearest) bodies first
    return out.slice(0, S.players).sort((a, b) => a.cx - b.cx).map(o => o.pts);   // then left to right
  }
  function deliver(lms, t) { if (S.on && S.cb) { try { S.cb(mirror(lms), t) } catch (e) { console.warn(e) } } }

  const bitmap = v => createImageBitmap(v, { resizeWidth: 320, resizeHeight: 240, resizeQuality: 'low' }).catch(() => createImageBitmap(v));
  function loop() {
    if (!S.on) return; S.raf = requestAnimationFrame(loop);
    const v = S.video; if (v.readyState < 2) return; const now = performance.now();
    if (S.worker) {
      if (S.busy || now < S.nextAt) return; S.busy = true; S.nextAt = now + 1000 / S.hz;
      bitmap(v).then(b => S.worker.postMessage({ t: 'frame', bmp: b, ts: now }, [b])).catch(() => { S.busy = false });
      return;
    }
    if (now < S.nextAt || v.currentTime === S.last) return; S.last = v.currentTime; S.nextAt = now + 1000 / 12;
    let r = null; try { r = S.lm.detectForVideo(v, now) } catch (e) { } deliver(r && r.landmarks, now);
  }
  function makeWorker() {
    return new Promise((ok, no) => {
      let w; try { w = new Worker(WORKER) } catch (e) { no(e); return }
      const to = setTimeout(() => { w.terminate(); no('timeout') }, 25000);
      w.onmessage = e => {
        const m = e.data;
        if (m.t === 'ready') { clearTimeout(to); ok(w) }
        else if (m.t === 'fail') { clearTimeout(to); w.terminate(); no(m.err) }
        else if (m.t === 'res') { S.busy = false; S.hz = m.ms > 45 ? 12 : m.ms > 30 ? 16 : 20; deliver(m.landmarks, m.ts) }
      };
      w.onerror = e => { clearTimeout(to); w.terminate(); no(e) };
      w.postMessage({ t: 'init', mp: MP, model: MODEL });
    });
  }
  async function start(o) {
    S.cb = o.onPoses; S.players = o.players || 2; S.video = o.video;
    const v = S.video; v.playsInline = true; v.muted = true; v.setAttribute('playsinline', '');
    S.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
    v.srcObject = S.stream; await v.play();
    S.busy = false; S.nextAt = 0; S.hz = 20;
    try { S.worker = await makeWorker() }
    catch (e) {
      console.warn('pose worker unavailable, using page thread', e); S.worker = null;
      const { FilesetResolver, PoseLandmarker } = await import(MP + '/vision_bundle.mjs');
      const fs = await FilesetResolver.forVisionTasks(MP + '/wasm');
      S.lm = await PoseLandmarker.createFromOptions(fs, { baseOptions: { modelAssetPath: MODEL, delegate: 'CPU' }, runningMode: 'VIDEO', numPoses: 2 });
    }
    S.on = true; loop();
  }
  function stop() {
    S.on = false; cancelAnimationFrame(S.raf);
    try { S.worker && S.worker.terminate() } catch (e) { } S.worker = null;
    try { S.stream.getTracks().forEach(t => t.stop()) } catch (e) { } S.stream = null;
    if (S.video) S.video.srcObject = null;
  }
  // map a mirrored 0..1 point to pixels inside an element showing the video with object-fit:cover
  function toScreen(p, el) {
    const W = el.clientWidth, H = el.clientHeight, v = S.video;
    const vw = (v && v.videoWidth) || 640, vh = (v && v.videoHeight) || 480;
    const k = Math.max(W / vw, H / vh), dw = vw * k, dh = vh * k;
    return { x: p.x * dw - (dw - W) / 2, y: p.y * dh - (dh - H) / 2 };
  }
  window.PoseCam = { start, stop, toScreen, get on() { return S.on }, _S: S, _mirror: mirror, _deliver: deliver };
})();
