#!/usr/bin/env node

import { runCli } from '../src/cli.js';

runCli().catch((err) => {
  console.error('\nAn unexpected error occurred:', err.message);
  process.exit(1);
});
