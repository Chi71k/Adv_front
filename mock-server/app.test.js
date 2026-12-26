// @vitest-environment node
// The real Express app is started on a free port: these tests prove that the SERVER refuses
// forbidden requests even if somebody bypasses the UI.
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import * as client from '../src/shared/lib/permissions.js';
import { createApp } from './app.js';
import { ROLE_PERMISSIONS } from './permissions.js';

const data = {};
const db = { collection: (name) => data[name], save: () => {} };
let server;
let base;

beforeAll(async () => {
  server = createApp({ db, registrySize: 200 }).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}/api`;
});
afterAll(() => server.close());
beforeEach(() => {
  data.users = ['analyst', 'manager', 'admin'].map((role) => ({
    id: role,
    role,
    name: role,
    password: 'x',
  }));
  data.scans = [];
  data.cases = [{ id: 'c1', status: 'in_review', assigneeId: null, comments: [] }];
});

const call = (role, method, path, body) =>
  fetch(base + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(role && { Authorization: `Bearer mock-token-${role}` }),
    },
    body: body && JSON.stringify(body),
  });

describe('mock API access control', () => {
  it('uses the same role table as the client', () => {
    expect(ROLE_PERMISSIONS).toEqual(client.ROLE_PERMISSIONS);
  });

  it.each(['/cases', '/scans', '/registry/search', '/users', '/auth/me', '/auth/users'])(
    'GET %s without a token -> 401',
    async (path) => {
      expect((await call(null, 'GET', path)).status).toBe(401);
    },
  );

  // role, method, path, body, expected status
  it.each([
    ['analyst', 'GET', '/users', undefined, 403],
    ['manager', 'GET', '/users', undefined, 403],
    ['admin', 'GET', '/users', undefined, 200],
    ['analyst', 'PATCH', '/cases/c1', { status: 'confirmed_fraud' }, 403],
    ['manager', 'PATCH', '/cases/c1', { status: 'confirmed_fraud' }, 200],
    ['analyst', 'PATCH', '/cases/c1', { status: 'in_review' }, 200],
    ['analyst', 'PATCH', '/cases/c1', { assigneeId: 'analyst' }, 403],
    ['manager', 'PATCH', '/cases/c1', { assigneeId: 'analyst' }, 200],
    ['analyst', 'PATCH', '/cases/c1', { status: 'in_review', assigneeId: 'analyst' }, 403],
    ['admin', 'PATCH', '/cases/c1', { riskScore: 0 }, 403],
    ['admin', 'DELETE', '/cases/c1', undefined, 403],
    ['manager', 'PATCH', '/users/analyst/role', { role: 'admin' }, 403],
    ['admin', 'PATCH', '/users/analyst/role', { role: 'manager' }, 200],
    ['admin', 'PATCH', '/users/analyst/role', { role: 'constructor' }, 400],
    ['admin', 'PATCH', '/users/admin/role', { role: 'analyst' }, 400],
  ])('%s %s %s %j -> %i', async (role, method, path, body, status) => {
    expect((await call(role, method, path, body)).status).toBe(status);
  });

  it('never returns passwords', async () => {
    expect(await (await call('admin', 'GET', '/users')).text()).not.toContain('password');
  });

  it('searches on the server and returns one page', async () => {
    const result = await (await call('analyst', 'GET', '/registry/search?q=KASP&page=999')).json();
    expect(result.items.length).toBeGreaterThan(0);
    expect(result.items.every((r) => r.url.includes('kasp'))).toBe(true);
    expect(result.page).toBe(result.pages); // too large page -> last page
  });
});
