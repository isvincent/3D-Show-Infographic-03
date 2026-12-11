const chords = [
  ['D3', 'A3', 'C4', 'E4'],
  ['Bb2', 'F3', 'A3', 'C4'],
  ['F3', 'C4', 'E4', 'G4'],
  ['C3', 'G3', 'D4', 'E4'],
];
const melody = [
  ['A4', 'E5', 'C5', 'E5', 'G5'],
  ['F4', 'C5', 'A4', 'D5', 'C5'],
  ['G4', 'E5', 'C5', 'A4', 'C5'],
  ['G4', 'D5', 'E5', 'G5', 'D5'],
];
let output;
let playing = false;

async function loadTone() {
  if (window.Tone) return window.Tone;
  await new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = new URL('../vendor/tone/build/Tone.js', import.meta.url).href;
    script.onload = resolve;
    script.onerror = () => { script.remove(); reject(new Error('Tone.js unavailable')); };
    document.head.append(script);
  });
  return window.Tone;
}

export async function toggleMusic() {
  const Tone = await loadTone();
  await Tone.start();
  const transport = Tone.getTransport();
  if (!output) {
    output = new Tone.Gain(0).toDestination();
    const delay = new Tone.FeedbackDelay('8n.', .27).connect(output);
    delay.wet.value = .24;
    const pad = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'sine' },
      envelope: { attack: 1.2, decay: 1, sustain: .55, release: 2.8 },
    }).connect(output);
    pad.volume.value = -21;
    const keys = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'triangle' },
      envelope: { attack: .035, decay: .46, sustain: .17, release: 1.8 },
    }).connect(delay);
    keys.volume.value = -18;
    transport.bpm.value = 65;
    let bar = 0;
    new Tone.Loop(time => {
      const i = bar % chords.length;
      pad.triggerAttackRelease(chords[i], '1m', time, .43);
      const beat = Tone.Time('4n').toSeconds();
      const offsets = [.25, 1.25, 2, 2.75, 3.5];
      for (const [step, note] of melody[i].entries()) {
        keys.triggerAttackRelease(note, '8n', time + offsets[step] * beat, step === 0 ? .50 : .32);
      }
      bar += 1;
    }, '1m').start(0);
  }
  playing = !playing;
  output.gain.rampTo(playing ? .57 : 0, .24);
  if (playing) transport.start('+0.05');
  else transport.pause();
  return playing;
}
