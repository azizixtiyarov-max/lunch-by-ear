// Optional macOS generation. The bundled clips need no model or install to play.
// Install sherpa-onnx-node and unpack the Sherpa Kokoro v1.1 Mandarin archive:
// https://k2-fsa.github.io/sherpa/onnx/tts/pretrained_models/kokoro.html
// Voice: zm_009, documented speaker 58 in the 103-speaker Mandarin edition.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import vm from 'node:vm';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    missing: { type: 'boolean' },
    clip: { type: 'string', multiple: true }
  }
});
if (positionals.length !== 1) {
  console.error('Usage: node scripts/generate-pronunciation.mjs <unpacked model directory> [--missing] [--clip id]');
  process.exit(1);
}

const context = vm.createContext({ window: {} });
for (const source of ['kunshan-catalog.js', 'data.js', 'phrases.js']) {
  vm.runInContext(readFileSync(new URL('../dist/' + source, import.meta.url), 'utf8'), context);
}
const directory = fileURLToPath(new URL('../dist/assets/ordering/', import.meta.url));
const catalog = [...context.window.LUNCH_MEALS, ...context.window.LUNCH_ORDER_PHRASES];
const selected = new Set(values.clip);
for (const id of selected) {
  if (!catalog.some(phrase => phrase.id === id)) throw new Error('Unknown clip: ' + id);
}
const phrases = catalog.filter(({ id }) =>
  (!selected.size || selected.has(id)) && (!values.missing || !existsSync(join(directory, id + '.m4a')))
);

if (!phrases.length) {
  console.log('No missing Mandarin clips.');
  process.exit(0);
}

const { OfflineTts, GenerationConfig, writeWave } = createRequire(import.meta.url)('sherpa-onnx-node');
const modelDir = resolve(positionals[0]);
const model = ['model.int8.onnx', 'model.onnx']
  .map(filename => join(modelDir, filename))
  .find(path => existsSync(path));
if (!model) throw new Error('Could not find the Kokoro v1.1 model in ' + modelDir);

const tts = new OfflineTts({
  model: {
    kokoro: {
      model,
      voices: join(modelDir, 'voices.bin'),
      tokens: join(modelDir, 'tokens.txt'),
      lexicon: ['lexicon-us-en.txt', 'lexicon-zh.txt'].map(file => join(modelDir, file)).join(',')
    },
    numThreads: 3,
    provider: 'cpu'
  }
});
if (tts.numSpeakers !== 103 || tts.sampleRate !== 24000) {
  throw new Error('Use the 103-speaker Kokoro v1.1 Mandarin model for this voice.');
}
// A slightly slower delivery keeps these dense names and preparation requests distinct.
const slowerOrders = new Set(['rice', 'thai-basil-pork', 'campus-veg-noodles']);

mkdirSync(directory, { recursive: true });
const staging = mkdtempSync(join(directory, '.tts-'));
try {
  for (const { id, order } of phrases) {
    const generationConfig = new GenerationConfig({
      sid: 58, speed: slowerOrders.has(id) ? 0.91 : 1, silenceScale: 0.55
    });
    const text = id === 'tomato' ? order.replace('炒蛋盖饭', '炒蛋 盖饭') : order;
    const spoken = tts.generate({ text, generationConfig });
    const peak = spoken.samples.reduce((max, value) => Math.max(max, Math.abs(value)), 0);
    if (!Number.isFinite(peak) || peak < 0.01 || spoken.samples.length < spoken.sampleRate * 0.4) {
      throw new Error('Missing or silent audio for ' + id);
    }
    // Reserve headroom ahead of AAC encoding and retain the natural level changes.
    const gain = Math.min(2, 0.84 / peak);
    spoken.samples = spoken.samples.map(value => value * gain);
    const wave = join(staging, id + '.wav');
    writeWave(wave, spoken);
    execFileSync('/usr/bin/afconvert', [
      '-f', 'm4af', '-d', 'aac', '-b', '48000', '--no-filler',
      wave, join(staging, id + '.m4a')
    ]);
  }
  for (const { id } of phrases) {
    renameSync(join(staging, id + '.m4a'), join(directory, id + '.m4a'));
  }
} finally {
  rmSync(staging, { recursive: true, force: true });
}
console.log(`Generated ${phrases.length} Mandarin clips with Kokoro v1.1 speaker zm_009.`);
