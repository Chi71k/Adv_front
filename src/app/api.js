// Composition root for the data-access layer (Dependency Injection).
// The HTTP client is created ONCE here and injected into every feature API factory.
// To switch from the mock server to the real ML backend, change only VITE_API_URL
// or swap one factory here - UI, slices and thunks stay untouched.
import { createHttpClient } from '@/shared/api/httpClient';
import { createAuthApi } from '@/features/auth';
import { createScannerApi } from '@/features/scanner';
import { createCasesApi } from '@/features/cases';
import { createRegistryApi } from '@/features/registry';
import { createSearchApi } from '@/features/search';
import { createUsersApi } from '@/features/users';

export function createApi(http) {
  return {
    auth: createAuthApi(http),
    scanner: createScannerApi(http),
    cases: createCasesApi(http),
    registry: createRegistryApi(http),
    search: createSearchApi(http),
    users: createUsersApi(http),
  };
}

export const http = createHttpClient({ baseURL: import.meta.env.VITE_API_URL || '/api' });
export const api = createApi(http);
