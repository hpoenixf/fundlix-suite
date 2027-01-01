import {readFileSync} from 'node:fs';

const statuses = new Set([
  'installed', 'not-installed', 'missing', 'outdated', 'modified', 'unmanaged', 'conflict', 'unsafe',
]);

try {
  const report = JSON.parse(readFileSync(0, 'utf8'));
  if (typeof report?.ok !== 'boolean' || !Array.isArray(report.modules) ||
      !Array.isArray(report.recovery) ||
      report.modules.some(module => !module || typeof module.id !== 'string' || !module.id ||
        typeof module.required !== 'boolean' || !statuses.has(module.status) ||
        (module.reason !== undefined && typeof module.reason !== 'string')) ||
      (report.error !== undefined && typeof report.error !== 'string')) {
    throw new Error('expected a doctor --json report with valid modules');
  }

  console.log(report.ok ? 'Skill check passed' : 'Skill check failed');
  if (report.error) console.log('Doctor error: ' + report.error);
  if (report.recovery.length) console.log('Recovery directories to inspect: ' + report.recovery.length);
  for (const {id, required, status, reason} of report.modules) {
    const scope = required ? 'required' : 'optional';
    console.log(`- ${id} (${scope}): ${status}${reason ? ' — ' + reason : ''}`);
  }
  process.exitCode = report.ok ? 0 : 1;
} catch (error) {
  console.error('Invalid doctor report: ' + error.message);
  process.exitCode = 2;
}
