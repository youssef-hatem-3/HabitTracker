/* eslint-env node */

const { spawnSync } = require('node:child_process');
const path = require('node:path');

const timezones = ['UTC', 'Africa/Cairo', 'America/Los_Angeles'];

for (const timezone of timezones) {
  console.log(`\nRunning local calendar-date tests in ${timezone}`);
  const result = spawnSync(
    process.execPath,
    [
      require.resolve('jest/bin/jest'),
      '--runInBand',
      '--runTestsByPath',
      '__tests__/habitDate.test.ts',
    ],
    {
      cwd: path.resolve(__dirname, '..'),
      env: { ...process.env, TZ: timezone },
      stdio: 'inherit',
    },
  );

  if (result.error) {
    console.error(result.error.message);
    process.exit(1);
  }
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}
