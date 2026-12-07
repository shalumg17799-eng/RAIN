// Writes the SCLAC Executive Briefing narration bank that the ElevenLabs proxy
// (api/_tts.js) reads. The proxy only speaks allowlisted server-side text, and
// the briefing's script is computed from the measures registry, so it is frozen
// here as JSON. sclac.briefing.test.ts fails if the two drift apart.
//
//   npx vite-node scripts/generate-sclac-narration.ts
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { executiveBriefing } from '../src/data/sclac/kpi/briefing';

const out = fileURLToPath(new URL('../src/data/sclac/kpi/briefingNarration.json', import.meta.url));
const bank = { narration: { jeff: executiveBriefing('jeff').narration, nancy: executiveBriefing('nancy').narration } };
writeFileSync(out, `${JSON.stringify(bank, null, 2)}\n`);
console.log(`wrote ${out}`);
