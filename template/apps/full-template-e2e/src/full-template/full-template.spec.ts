import { execFileSync } from 'child_process';
import { join } from 'path';

describe('CLI tests', () => {
  it('should print a message', () => {
    const cliPath = join(process.cwd(), 'dist/packages/full-template');

    const output = execFileSync(process.execPath, [cliPath]).toString();

    expect(output).toMatch(/Hello World/);
  });
});
