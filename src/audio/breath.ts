// Measure only the current frame. The calibration stores scalar levels, never audio.
export function breathMeter(analyser: AnalyserNode) {
  analyser.fftSize = 2048;
  analyser.smoothingTimeConstant = 0.1;
  const samples = new Float32Array(analyser.fftSize);
  const bins = new Float32Array(analyser.frequencyBinCount);
  const hz = analyser.context.sampleRate / analyser.fftSize;
  const levels: number[] = [];
  let floor = 0;
  const result = { level: 0, strength: 0 };
  // Compare flatness within bands so a mic's bass roll-off or wind rumble
  // doesn't look like a pitched voice just because the spectrum slopes.
  const bands = [60, 480, 1550, 4100, 7500].map((f) =>
    Math.min(bins.length, Math.ceil(f / hz)),
  );
  function noisy() {
    analyser.getFloatFrequencyData(bins);
    let total = 0,
      diffuse = 0,
      peak = 0;
    for (let b = 1; b < bands.length; b++) {
      const start = bands[b - 1],
        end = bands[b];
      if (end <= start) continue;
      let sum = 0,
        log = 0;
      for (let i = start; i < end; i++) {
        const db = Math.max(-120, bins[i]);
        const power = 10 ** (db / 10);
        peak = Math.max(peak, power);
        sum += power;
        log += db;
      }
      total += sum;
      const n = end - start;
      const flatness = 10 ** (log / n / 10) / (sum / n);
      if (flatness > 0.13) diffuse += sum;
    }
    return peak < total * 0.49 && diffuse > total * 0.12;
  }
  return (calibrating: boolean) => {
    analyser.getFloatTimeDomainData(samples);
    let sum = 0;
    for (const x of samples) sum += x * x;
    const rms = Math.sqrt(sum / samples.length);
    result.level = Math.min(1, Math.log1p(750 * rms) / 5);
    result.strength = 0;
    if (calibrating) {
      if (rms > 0) levels.push(rms);
      return result;
    }
    if (levels.length) {
      levels.sort((a, b) => a - b);
      floor = levels[Math.floor(levels.length * 0.25)];
      levels.length = 0;
    }
    // Recover quickly when someone started blowing during calibration.
    if (rms < floor) floor += 0.12 * (rms - floor);
    else if (rms < floor * 1.4) floor += 0.012 * (rms - floor);
    const threshold = Math.max(0.00135, floor * 1.65);
    if (rms >= threshold && noisy())
      result.strength = Math.min(1, 0.42 + 0.42 * Math.log2(rms / threshold));
    return result;
  };
}
