import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import PostPeer, { APIConnectionTimeoutError, NotFoundError, PostPeerError } from '../src/index';

const jsonResponse = (body: unknown, init: ResponseInit = {}): Response =>
  new Response(JSON.stringify(body), {
    headers: { 'content-type': 'application/json', ...init.headers },
    ...init,
  });

const originalApiKey = process.env['POSTPEER_API_KEY'];

beforeEach(() => {
  delete process.env['POSTPEER_API_KEY'];
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
  if (originalApiKey === undefined) {
    delete process.env['POSTPEER_API_KEY'];
  } else {
    process.env['POSTPEER_API_KEY'] = originalApiKey;
  }
});

describe('PostPeer', () => {
  it('requires an API key', () => {
    expect(() => new PostPeer()).toThrow(PostPeerError);
  });

  it('reads the API key from the environment', async () => {
    process.env['POSTPEER_API_KEY'] = 'env-key';
    const requests: Request[] = [];
    const fetch = vi.fn(async (request: RequestInfo | URL) => {
      requests.push(request as Request);
      return jsonResponse({ ok: true });
    });

    const postPeer = new PostPeer({ fetch, maxRetries: 0 });
    await postPeer.health.verifyAccessKey();

    expect(requests[0]?.headers.get('x-access-key')).toBe('env-key');
  });

  it('edits the published copy for a specific account', async () => {
    const fetch = vi.fn(async (request: RequestInfo | URL) => {
      const req = request as Request;
      expect(req.method).toBe('POST');
      expect(new URL(req.url).pathname).toBe('/v1/posts/post-1/edit');
      expect(await req.json()).toEqual(body);
      return jsonResponse({ success: true });
    });
    const postPeer = new PostPeer({ apiKey: 'test', fetch, maxRetries: 0 });
    const body = { platform: 'linkedin', accountId: 'account-1', content: 'Updated' } as const;
    await postPeer.posts.editPublished({ path: { postId: 'post-1' }, body });
    expect(fetch).toHaveBeenCalledOnce();
  });

  it('keeps multiple clients isolated', async () => {
    const headers: string[] = [];
    const fetch = vi.fn(async (request: RequestInfo | URL) => {
      headers.push((request as Request).headers.get('x-access-key') ?? '');
      return jsonResponse({ ok: true });
    });
    const first = new PostPeer({ apiKey: 'first-key', fetch, maxRetries: 0 });
    const second = new PostPeer({ apiKey: 'second-key', fetch, maxRetries: 0 });

    await first.health.verifyAccessKey();
    await second.health.verifyAccessKey();

    expect(headers).toEqual(['first-key', 'second-key']);
  });

  it('exposes the generated resource structure', () => {
    const postPeer = new PostPeer({
      apiKey: 'test-key',
      fetch: vi.fn(),
      maxRetries: 0,
    });

    expect(postPeer.posts.create).toBeTypeOf('function');
    expect(postPeer.posts.edit).toBeTypeOf('function');
    expect(postPeer.posts.retry).toBeTypeOf('function');
    expect(postPeer.posts.syncExternal).toBeTypeOf('function');
    expect(postPeer.posts.scheduled.edit).toBeTypeOf('function');
    expect(postPeer.posts.scheduled.reschedule).toBeTypeOf('function');
    expect(postPeer.analytics.instagram.getFollowerStats).toBeTypeOf('function');
    expect(postPeer.analytics.instagram.getAccountInsights).toBeTypeOf('function');
    expect(postPeer.analytics.instagram.getDemographics).toBeTypeOf('function');
    expect(postPeer.connect.facebook.getSelection).toBeTypeOf('function');
    expect(postPeer.connect.facebook.submitSelection).toBeTypeOf('function');
    expect(postPeer.connect.integrations.get).toBeTypeOf('function');
    expect(postPeer.connect.integrations.list).toBeTypeOf('function');
    expect(postPeer.connect.integrations.move).toBeTypeOf('function');
    expect(postPeer.comments.list).toBeTypeOf('function');
    expect(postPeer.comments.create).toBeTypeOf('function');
    expect(postPeer.comments.delete).toBeTypeOf('function');
    expect(postPeer.comments.hide).toBeTypeOf('function');
    expect(postPeer.messages.listConversations).toBeTypeOf('function');
    expect(postPeer.messages.send).toBeTypeOf('function');
    expect(postPeer.messages.getConversation).toBeTypeOf('function');
    expect(postPeer.commentAutomations.list).toBeTypeOf('function');
    expect(postPeer.commentAutomations.create).toBeTypeOf('function');
    expect(postPeer.commentAutomations.update).toBeTypeOf('function');
    expect(postPeer.commentAutomations.delete).toBeTypeOf('function');
    expect(postPeer.commentAutomations.posts.list).toBeTypeOf('function');
    expect(postPeer.commentAutomations.logs.list).toBeTypeOf('function');
    expect(postPeer.linkedin.lookupOrganization).toBeTypeOf('function');
    expect(postPeer.profiles.create).toBeTypeOf('function');
    expect(postPeer.notifications.test).toBeTypeOf('function');
    expect(postPeer.ai.generateImage).toBeTypeOf('function');
  });

  it('throws typed API errors', async () => {
    const fetch = vi.fn(async () =>
      jsonResponse(
        { code: 'missing_profile', message: 'Profile not found' },
        { headers: { 'x-request-id': 'req_123' }, status: 404 },
      ),
    );
    const postPeer = new PostPeer({ apiKey: 'test-key', fetch, maxRetries: 0 });

    await expect(postPeer.profiles.get({ path: { id: 'missing' } })).rejects.toMatchObject({
      code: 'missing_profile',
      message: 'Profile not found',
      requestId: 'req_123',
      status: 404,
    });
    await expect(postPeer.profiles.get({ path: { id: 'missing' } })).rejects.toBeInstanceOf(NotFoundError);
  });

  it('retries transient responses', async () => {
    vi.useFakeTimers();
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(jsonResponse({ error: 'temporary' }, { status: 500 }))
      .mockResolvedValueOnce(jsonResponse({ error: 'temporary' }, { status: 503 }))
      .mockResolvedValueOnce(jsonResponse({ ok: true }));
    const postPeer = new PostPeer({ apiKey: 'test-key', fetch, maxRetries: 2 });

    const request = postPeer.health.check();
    await vi.runAllTimersAsync();
    await expect(request).resolves.toMatchObject({ data: { ok: true } });
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  it('times out requests', async () => {
    vi.useFakeTimers();
    const fetch = vi.fn<typeof globalThis.fetch>((request) => {
      const signal = (request as Request).signal;
      return new Promise((_resolve, reject) => {
        signal.addEventListener('abort', () => reject(signal.reason), { once: true });
      });
    });
    const postPeer = new PostPeer({
      apiKey: 'test-key',
      fetch,
      maxRetries: 0,
      timeout: 25,
    });

    const request = postPeer.health.check();
    const rejection = expect(request).rejects.toBeInstanceOf(APIConnectionTimeoutError);
    await vi.advanceTimersByTimeAsync(25);
    await rejection;
  });

  it('creates a new isolated client with withOptions', () => {
    const postPeer = new PostPeer({ apiKey: 'first-key', maxRetries: 0 });
    const other = postPeer.withOptions({ apiKey: 'second-key' });

    expect(other).not.toBe(postPeer);
    expect(other.apiKey).toBe('second-key');
    expect(postPeer.apiKey).toBe('first-key');
  });
});
