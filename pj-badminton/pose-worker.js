/* Camera mode body tracking, run OFF the game's main thread so the 3D game stays smooth.
   The page sends camera frames (ImageBitmap); this worker runs MediaPipe Pose on the CPU
   (keeps the graphics card free for the game) and sends back only the body points.
   Two-player mode ("split"): the whole picture is tracked first. If one half has nobody in it
   (tracking two people in one picture often loses the second child), that half is cut out and
   tracked again on its own, which finds a single child much more reliably.
   The camera picture never leaves the computer. */
var V = null, FS = null, MODEL = null, lm = null, half = [null, null], cv = [null, null];
self.module = { exports: {} }; self.exports = self.module.exports;   // let the CommonJS bundle load in a worker

function make(n) {
  return V.PoseLandmarker.createFromOptions(FS, {
    baseOptions: { modelAssetPath: MODEL, delegate: 'CPU' },
    runningMode: 'VIDEO', numPoses: n,
    minPoseDetectionConfidence: 0.35, minPosePresenceConfidence: 0.35, minTrackingConfidence: 0.35
  });
}

onmessage = async function (e) {
  var m = e.data;
  if (m.t === 'init') {
    try {
      importScripts('assets/mp/vision_bundle.js');   // local copy (the CDN's .cjs file type is refused by workers)
      V = self.module.exports; MODEL = m.model;
      FS = await V.FilesetResolver.forVisionTasks(m.mp + '/wasm');
      lm = await make(2);
      postMessage({ t: 'ready' });
    } catch (err) { postMessage({ t: 'fail', err: String(err) }); }
  } else if (m.t === 'frame') {
    var out = [], t0 = performance.now(), b = m.bmp;
    try {
      if (lm) { var r0 = lm.detectForVideo(b, m.ts); if (r0 && r0.landmarks) out = r0.landmarks.slice(); }
      if (m.split && typeof OffscreenCanvas !== 'undefined') {
        // which halves of the picture already have a child in them?
        var got = [false, false];
        for (var q of out) { if (q[11] && q[12]) got[(q[11].x + q[12].x) / 2 < 0.5 ? 0 : 1] = true; }
        if (!got[0] || !got[1]) {
          if (!half[0]) { half[0] = await make(1); half[1] = await make(1); }
          var W = b.width, H = b.height, hw = Math.floor(W / 2);
          for (var i = 0; i < 2; i++) {
            if (got[i]) continue;   // only look again at the half where nobody was found
            if (!cv[i] || cv[i].width !== hw || cv[i].height !== H) cv[i] = new OffscreenCanvas(hw, H);
            cv[i].getContext('2d').drawImage(b, i * hw, 0, hw, H, 0, 0, hw, H);
            var r = half[i].detectForVideo(cv[i], m.ts);
            // put the points back into whole-picture coordinates
            if (r && r.landmarks) for (var p of r.landmarks) out.push(p.map(function (k) { return { x: (k.x * hw + i * hw) / W, y: k.y, z: k.z, visibility: k.visibility }; }));
          }
        }
      }
    } catch (err) {}
    try { b.close(); } catch (err) {}
    postMessage({ t: 'res', landmarks: out, ts: m.ts, ms: performance.now() - t0 });
  }
};
