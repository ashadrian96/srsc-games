/* Camera mode body tracking, run OFF the game's main thread so the 3D game stays smooth.
   The page sends small camera frames (ImageBitmap); this worker runs MediaPipe Pose on the CPU
   (keeps the graphics card free for the game) and sends back only the body points.
   The camera picture never leaves the computer. */
var lm = null;
self.module = { exports: {} }; self.exports = self.module.exports;   // let the CommonJS bundle load in a worker

onmessage = async function (e) {
  var m = e.data;
  if (m.t === 'init') {
    try {
      importScripts('assets/mp/vision_bundle.js');   // local copy (the CDN's .cjs file type is refused by workers)
      var V = self.module.exports;
      var fs = await V.FilesetResolver.forVisionTasks(m.mp + '/wasm');
      lm = await V.PoseLandmarker.createFromOptions(fs, {
        baseOptions: { modelAssetPath: m.model, delegate: 'CPU' },
        runningMode: 'VIDEO', numPoses: 2
      });
      postMessage({ t: 'ready' });
    } catch (err) { postMessage({ t: 'fail', err: String(err) }); }
  } else if (m.t === 'frame') {
    var res = null, t0 = performance.now();
    try { if (lm) res = lm.detectForVideo(m.bmp, m.ts); } catch (err) {}
    try { m.bmp.close(); } catch (err) {}
    postMessage({ t: 'res', landmarks: res ? res.landmarks : [], ts: m.ts, ms: performance.now() - t0 });
  }
};
