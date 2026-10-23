import { timingSafeEqual } from 'node:crypto';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_BODY_BYTES = 160_000;
const MAX_MESSAGES = 10;
const MAX_MESSAGE_LENGTH = 4_000;
const MAX_TOTAL_MESSAGE_LENGTH = 20_000;

type ClaudeMessage = {
  role: 'user' | 'assistant';
  content: string;
};

class PayloadTooLargeError extends Error {}

function jsonResponse(body: object, status: number): Response {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  });
}

function hasValidAccessToken(request: Request, expectedToken: string): boolean {
  const authorization = request.headers.get('authorization');
  if (!authorization?.toLowerCase().startsWith('bearer ')) return false;

  const provided = Buffer.from(authorization.slice(7), 'utf8');
  const expected = Buffer.from(expectedToken, 'utf8');

  return provided.length === expected.length &&
    timingSafeEqual(provided, expected);
}

async function readJsonBody(request: Request): Promise<unknown> {
  if (!request.body) throw new SyntaxError('Request body is required');

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    totalBytes += value.byteLength;
    if (totalBytes > MAX_BODY_BYTES) {
      await reader.cancel();
      throw new PayloadTooLargeError();
    }
    chunks.push(value);
  }

  return JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown;
}

function parseMessages(body: unknown): ClaudeMessage[] | null {
  if (!body || typeof body !== 'object' || !('messages' in body)) return null;

  const messages = body.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES) {
    return null;
  }

  let totalLength = 0;
  const parsedMessages: ClaudeMessage[] = [];

  for (const message of messages) {
    if (
      !message ||
      typeof message !== 'object' ||
      !('role' in message) ||
      !('content' in message) ||
      (message.role !== 'user' && message.role !== 'assistant') ||
      typeof message.content !== 'string' ||
      message.content.trim().length === 0 ||
      message.content.length > MAX_MESSAGE_LENGTH
    ) {
      return null;
    }

    totalLength += message.content.length;
    if (totalLength > MAX_TOTAL_MESSAGE_LENGTH) return null;

    parsedMessages.push({ role: message.role, content: message.content });
  }

  if (!parsedMessages.some(({ role }) => role === 'user')) return null;
  return parsedMessages;
}

function extractText(response: unknown): string | null {
  if (!response || typeof response !== 'object' || !('content' in response)) return null;
  if (!Array.isArray(response.content)) return null;

  const textBlocks = response.content.filter(
    (block): block is { type: 'text'; text: string } =>
      !!block &&
      typeof block === 'object' &&
      'type' in block &&
      block.type === 'text' &&
      'text' in block &&
      typeof block.text === 'string',
  );

  return textBlocks.length > 0 ? textBlocks.map(({ text }) => text).join('') : null;
}

export async function POST(request: Request): Promise<Response> {
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  const accessToken = process.env.CLAUDE_API_ACCESS_TOKEN?.trim();

  if (!apiKey || !accessToken || accessToken.length < 32) {
    if (accessToken && accessToken.length < 32) {
      console.error('Claude API access token is configured but shorter than the required 32 characters');
    }
    return jsonResponse({ error: 'Claude API is not configured on the server' }, 503);
  }

  if (!hasValidAccessToken(request, accessToken)) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  const contentType = request.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase();
  if (contentType !== 'application/json') {
    return jsonResponse({ error: 'Content-Type must be application/json' }, 415);
  }

  let body: unknown;
  try {
    body = await readJsonBody(request);
  } catch (error) {
    if (error instanceof PayloadTooLargeError) {
      return jsonResponse({ error: 'Request body is too large' }, 413);
    }
    if (error instanceof SyntaxError) {
      return jsonResponse({ error: 'Request body must be valid JSON' }, 400);
    }

    console.error('Failed to read Claude API request body', error);
    return jsonResponse({ error: 'Unable to read request body' }, 400);
  }

  const messages = parseMessages(body);
  if (!messages) {
    return jsonResponse(
      {
        error: `Provide 1-${MAX_MESSAGES} user/assistant messages with non-empty text, each up to ${MAX_MESSAGE_LENGTH} characters and ${MAX_TOTAL_MESSAGE_LENGTH} characters total.`,
      },
      400,
    );
  }

  let claudeResponse: Response;
  try {
    claudeResponse = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-5',
        max_tokens: 1024,
        messages,
      }),
      signal: AbortSignal.timeout(30_000),
    });
  } catch (error) {
    console.error('Claude API request failed', error);
    return jsonResponse({ error: 'Unable to reach Claude API' }, 502);
  }

  if (!claudeResponse.ok) {
    console.error('Claude API returned an error', { status: claudeResponse.status });
    return jsonResponse({ error: 'Claude API request failed' }, 502);
  }

  let responseBody: unknown;
  try {
    responseBody = await claudeResponse.json();
  } catch (error) {
    console.error('Claude API returned invalid JSON', error);
    return jsonResponse({ error: 'Claude API returned an invalid response' }, 502);
  }

  const content = extractText(responseBody);
  if (content === null) {
    console.error('Claude API response did not contain text');
    return jsonResponse({ error: 'Claude API returned no text response' }, 502);
  }

  return jsonResponse({ content }, 200);
}
