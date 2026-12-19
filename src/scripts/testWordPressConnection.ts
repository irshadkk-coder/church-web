import fs from 'node:fs';
import path from 'node:path';
import {
  getWordPressTestTargetConfig,
  runWordPressConnectivityDiagnostics,
  type WPTestEndpointKey,
} from '../services/wordpress';

const ALLOWED_KEYS = new Set<WPTestEndpointKey>([
  'settings',
  'church_video',
  'church_pdf',
  'church_event',
  'church_ministry',
  'pages',
  'posts',
]);

/**
 * Read-only loader for .env.local / .env when invoked via CLI.
 * Never creates or modifies any .env files and never overwrites existing process.env vars.
 */
function loadLocalEnvReadOnly(): void {
  const candidates = ['.env.local', '.env'];
  for (const filename of candidates) {
    const filePath = path.resolve(process.cwd(), filename);
    if (!fs.existsSync(filePath)) continue;

    const raw = fs.readFileSync(filePath, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx <= 0) continue;

      const key = trimmed.slice(0, eqIdx).trim();
      let value = trimmed.slice(eqIdx + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }

      if (process.env[key] === undefined) {
        process.env[key] = value;
      }
    }
  }
}

async function main(): Promise<void> {
  loadLocalEnvReadOnly();

  const endpointArg = process.argv
    .find((arg) => arg.startsWith('--endpoint='))
    ?.split('=')[1]
    ?.trim()
    .toLowerCase();

  let selected: WPTestEndpointKey[] | undefined;
  if (endpointArg && endpointArg !== 'all') {
    if (!ALLOWED_KEYS.has(endpointArg as WPTestEndpointKey)) {
      console.error(
        `Invalid --endpoint value "${endpointArg}". Allowed: all, settings, church_video, church_pdf, church_event, church_ministry, pages, posts.`
      );
      process.exitCode = 1;
      return;
    }
    selected = [endpointArg as WPTestEndpointKey];
  }

  const target = getWordPressTestTargetConfig();
  if (!target.wpApiBaseUrl) {
    console.error(`Configuration check failed: ${target.configError}`);
    console.error(
      'Set WORDPRESS_TEST_API_URL in .env.local (e.g. WORDPRESS_TEST_API_URL="https://church.kesug.com/wp-json/wp/v2") and re-run.'
    );
    process.exitCode = 1;
    return;
  }

  console.log(`\nWordPress Isolated Connectivity Diagnostic`);
  console.log(`Target Origin : ${target.targetOrigin}`);
  console.log(`WP REST Base  : ${target.wpApiBaseUrl}`);
  console.log(`Settings URL  : ${target.settingsUrl}`);
  console.log('------------------------------------------------------------');

  const report = await runWordPressConnectivityDiagnostics(selected);

  for (const ep of report.endpoints) {
    const statusLabel = ep.ok ? 'PASS' : 'FAIL';
    console.log(
      `[${statusLabel}] ${ep.label} | HTTP ${ep.httpStatus ?? 'ERR'} | ${ep.contentType ?? 'no-content-type'} | ${ep.latencyMs}ms | items=${ep.itemCount ?? 'n/a'}`
    );

    if (ep.infinityFreeChallenge.detected) {
      console.log(
        `       InfinityFree Anti-Bot Challenge Detected: ${ep.infinityFreeChallenge.indicators.join('; ')}`
      );
    }

    if (ep.error) {
      console.log(`       Error: ${ep.error}`);
    }

    if (ep.sampleTitles.length > 0) {
      console.log(`       Samples: ${ep.sampleTitles.join(' | ')}`);
    }

    for (const issue of ep.acfIssues) {
      const ref = issue.slug ? `${issue.slug}` : issue.itemId !== null ? `id=${issue.itemId}` : 'root';
      console.log(
        `       [${issue.severity.toUpperCase()}] (${ref}) ${issue.field}: ${issue.message}`
      );
    }
  }

  console.log('------------------------------------------------------------');
  console.log(
    `Summary: ${report.summary.passed}/${report.summary.total} passed, ${report.summary.failed} failed, InfinityFree blocks=${report.summary.infinityFreeBlocked}, ACF errors=${report.summary.acfErrors}, ACF warnings=${report.summary.acfWarnings}\n`
  );

  if (report.summary.failed > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('Unexpected diagnostic error:', err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
