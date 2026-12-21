import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from './AuthContext.jsx';
import { tokenStore } from '../api/client.js';

function Probe() {
  const { user, loading } = useAuth();
  return <p>{loading ? 'loading' : user ? `user:${user.name}` : 'anonymous'}</p>;
}

const respond = (status, body) =>
  new Response(body, { status, headers: { 'Content-Type': status < 500 ? 'application/json' : 'text/html' } });

describe('AuthProvider session restore', () => {
  beforeEach(() => tokenStore.set('saved-token'));
  afterEach(() => {
    vi.unstubAllGlobals();
    tokenStore.clear();
  });

  it('clears the saved session when the token is rejected (401)', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respond(401, JSON.stringify({ error: { message: 'Invalid token' } }))));
    render(<AuthProvider><Probe /></AuthProvider>);
    await waitFor(() => expect(screen.getByText('anonymous')).toBeInTheDocument());
    expect(tokenStore.get()).toBeNull();
  });

  it('keeps the saved session when the server is waking up (503)', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respond(503, '<html>Service Unavailable</html>')));
    render(<AuthProvider><Probe /></AuthProvider>);
    await waitFor(() => expect(screen.getByText('anonymous')).toBeInTheDocument());
    expect(tokenStore.get()).toBe('saved-token');
  });
});
