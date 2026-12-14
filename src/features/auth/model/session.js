// Persists the fake session (token + user) between page reloads.
import { readJson, tokenStorage, writeJson } from '@/shared/lib/storage';

export const authSession = {
  load: () => ({ token: tokenStorage.get(), user: readJson('user', null) }),
  save: ({ token, user }) => {
    tokenStorage.set(token);
    writeJson('user', user);
  },
  clear: () => {
    tokenStorage.clear();
    writeJson('user', null);
  },
};
