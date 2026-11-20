import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const cli = process.env.LIGHTHOUSE_CLI || './node_modules/lighthouse/cli/index.js';
const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const origin = process.env.MEBEL_FRONTEND_URL || 'http://127.0.0.1:4321';
const routes = {
  home: '/', category: '/kuhni/uglovye/', works: '/raboty/',
  project: '/raboty/uglovaya-kuhnya-mdf/', model: '/modeli/kuhnya-svetlye-fasady/',
  blog: '/blog/', article: '/blog/kak-podgotovit-razmery-kuhni/', info: '/o-nas/',
};
const selected = process.env.MEBEL_TEMPLATES?.split(',') || Object.keys(routes);
const runs = Number(process.env.MEBEL_RUNS || 3);
if (!Number.isInteger(runs) || runs < 1 || selected.some(name => !(name in routes))) {
  throw new Error('MEBEL_TEMPLATES or MEBEL_RUNS is invalid');
}
const result = {};
for (const template of selected) {
  const path = routes[template];
  result[template] = [];
  for (let run = 1; run <= runs; run++) {
    const report = `/private/tmp/mebel-lh-${template}-${run}.json`;
    const completed = spawnSync(process.execPath, [cli, new URL(path, origin).toString(),
      '--only-categories=performance', '--output=json', `--output-path=${report}`,
      '--chrome-flags=--headless --no-sandbox', '--quiet'],
      { env: { ...process.env, CHROME_PATH: chrome }, encoding: 'utf8', timeout: 120000 });
    if (completed.status !== 0) throw new Error(`${template} run ${run}: ${completed.stderr || completed.stdout}`);
    const data = JSON.parse(readFileSync(report, 'utf8'));
    const metrics = {
      score: Math.round(data.categories.performance.score * 100),
      fcp: data.audits['first-contentful-paint'].numericValue,
      lcp: data.audits['largest-contentful-paint'].numericValue,
      cls: data.audits['cumulative-layout-shift'].numericValue,
      tbt: data.audits['total-blocking-time'].numericValue,
    };
    result[template].push(metrics);
    process.stdout.write(`${template} ${run}/${runs}: ${metrics.score}\n`);
  }
}
writeFileSync(process.env.MEBEL_REPORT || '/private/tmp/mebel-lighthouse-results.json', JSON.stringify(result, null, 2));
