// Transpiles the pure-logic modules to CommonJS so tests/unit.cjs can run without a browser.
import {buildSync} from 'esbuild';import fs from 'node:fs';
const files=['services/ai','services/context','services/history','services/language','services/library','services/questions','services/learning','services/revision','utils/validators','utils/validateFile','data/education','types/index'].map(f=>`src/${f}.ts`);
fs.rmSync('.test-out',{recursive:true,force:true});
buildSync({entryPoints:files,outdir:'.test-out',format:'cjs',platform:'node',target:'node18',logLevel:'error',outbase:'src'});
fs.writeFileSync('.test-out/package.json','{"type":"commonjs"}');
