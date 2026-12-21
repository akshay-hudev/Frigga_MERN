import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, SERVER_WAKING_MESSAGE, request, wakeServer } from './client.js';

const htmlResponse = (status) =>
  new Response('<html><body>Bad Gateway</body></html>', { status, headers: { 'Content-Type': 'text/html' } });
const jsonResponse = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

afterEach(() => vi.unstubAllGlobals());

describe('request error mapping', () => {
  it('maps a network failure to the waking-up message', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    const err = await request('/auth/login', { method: 'POST', body: {} }).catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(0);
    expect(err.message).toBe(SERVER_WAKING_MESSAGE);
  });

  it.each([502, 503, 504])('maps a %i proxy page to the waking-up message', async (status) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(htmlResponse(status)));
    const err = await request('/auth/login', { method: 'POST', body: {} }).catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(status);
    expect(err.message).toBe(SERVER_WAKING_MESSAGE);
  });

  it('keeps the server message for other errors', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(401, { error: { message: 'Invalid email or password' } })));
    const err = await request('/auth/login', { method: 'POST', body: {} }).catch((e) => e);
    expect(err.status).toBe(401);
    expect(err.message).toBe('Invalid email or password');
  });
});

describe('wakeServer', () => {
  it('pings /api/health and swallows failures', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    vi.stubGlobal('fetch', fetchMock);
    expect(() => wakeServer()).not.toThrow();
    await Promise.resolve(); // let the rejection settle without an unhandled-rejection error
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(new URL(fetchMock.mock.calls[0][0]).pathname).toBe('/api/health');
  });
});
