// Return only a normalized wind strength. Reuse analyser buffers between frames.
export function breathMeter(analyser: AnalyserNode) {
  analyser.fftSize = 2048;
  analyser.smoothingTimeConstant = 0.12;
  const samples = new Float32Array(analyser.fftSize);
  const bins = new Float32Array(analyser.frequencyBinCount);
  const hz = analyser.context.sampleRate / analyser.fftSize;
  const start = Math.ceil(65 / hz),
    end = Math.min(bins.length, Math.ceil(5000 / hz));
  let floor = 0;
  let frames = 0;
  return (calibrating: boolean) => {
    analyser.getFloatTimeDomainData(samples);
    let sum = 0;
    for (const x of samples) sum += x * x;
    const rms = Math.sqrt(sum / samples.length);
    if (calibrating) {
      floor += (rms - floor) / ++frames;
      return 0;
    }
    if (rms < floor * 1.5) floor += 0.015 * (rms - floor);
    const threshold = Math.max(0.009, floor * 2.5);
    if (rms < threshold) return 0;
    analyser.getFloatFrequencyData(bins);
    // Speech and music tend to concentrate energy in a few harmonic peaks.
    // Wind usually has a low rumble plus a diffuse, noisy midrange.
    let energy = 0,
      low = 0,
      peak = 0,
      mid = 0,
      logMid = 0,
      count = 0;
    for (let i = start; i < end; i++) {
      const db = Math.max(-120, bins[i]);
      const power = 10 ** (db / 10);
      energy += power;
      peak = Math.max(peak, power);
      if (i * hz < 850) low += power;
      if (i * hz >= 550 && i * hz < 3500) {
        mid += power;
        logMid += db;
        count++;
      }
    }
    const flatness = 10 ** (logMid / count / 10) / (mid / count);
    if (
      peak > energy * 0.38 ||
      low < energy * 0.07 ||
      mid < energy * 0.0005 ||
      flatness < 0.14
    )
      return 0;
    return Math.min(1, 0.32 + 0.42 * Math.log2(rms / threshold));
  };
}
