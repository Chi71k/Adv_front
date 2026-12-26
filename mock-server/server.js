// FraudShield mock backend: reads the settings from the environment and starts the app.
import { createApp } from './app.js';
import { createDb } from './db.js';

const PORT = Number(process.env.MOCK_PORT || 4000);
const FAIL_RATE = Number(process.env.MOCK_FAIL_RATE || 0); // e.g. 0.1 = 10% random errors
// MOCK_DELAY=<ms> fixes the latency (used by the benchmark scripts for repeatable results).
const FIXED_DELAY = process.env.MOCK_DELAY !== undefined ? Number(process.env.MOCK_DELAY) : null;
const REGISTRY_SIZE = Number(process.env.REGISTRY_SIZE || 5000);

const app = createApp({
  db: createDb(process.env.MOCK_DB || undefined),
  minDelay: FIXED_DELAY ?? 400,
  maxDelay: FIXED_DELAY ?? 800,
  failRate: FAIL_RATE,
  registrySize: REGISTRY_SIZE,
});

app.listen(PORT, () => {
  process.stdout.write(
    `Mock API on http://localhost:${PORT}/api  (fail rate: ${FAIL_RATE * 100}%, registry: ${REGISTRY_SIZE} records)\n`,
  );
});
