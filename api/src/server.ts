import { createApi } from './api.ts';
import { loadGuardians } from './data.ts';
import { listen } from './http.ts';
import { createTokenStore } from './tokens.ts';

/** A porta que o app usa no modo API (spec 007). */
const PORT = 3333;

await listen(
  createApi({ guardians: loadGuardians(), tokens: createTokenStore() }),
  PORT,
);
console.log(
  `API da FIAP School em http://localhost:${PORT} (só neste computador). Ctrl+C para parar.`,
);
