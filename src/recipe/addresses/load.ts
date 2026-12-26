import { publicHostOf } from './hosts';
import { RECIPE_LIMITS } from '#kit/recipe/limits';

const MESSAGES = {
  address: 'This address is not allowed.',
  offline: 'The site could not be reached.',
  slow: 'The site took too long to answer.',
  refused: 'The site answered with an error.',
  busy: 'The site has had too many requests. It will be tried again later.',
  'too-big': 'The site sent more than 1 MB.',
  'not-json': 'The site did not send JSON.',
};

export type LoadErrorCode = keyof typeof MESSAGES;

export class LoadError extends Error {
  readonly code: LoadErrorCode;
  readonly status?: number;

  constructor(code: LoadErrorCode, status?: number) {
    super(MESSAGES[code]);
    this.name = 'LoadError';
    this.code = code;
    this.status = status;
  }
}

const REQUEST: RequestInit = {
  method: 'GET',
  credentials: 'omit',
  referrerPolicy: 'no-referrer',
  redirect: 'error',
};

async function readBody(response: Response) {
  const reader = response.body?.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let text = '';

  if (!reader) {
    return text;
  }

  for (;;) {
    const { done, value } = await reader.read();

    if (done) {
      return text + decoder.decode();
    }

    size += value.byteLength;

    if (size > RECIPE_LIMITS.responseBytes) {
      await reader.cancel().catch(() => {});
      throw new LoadError('too-big');
    }

    text += decoder.decode(value, { stream: true });
  }
}

function parseBody(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw new LoadError('not-json');
  }
}

export type LoadOptions = {
  fetch?: (url: string, init: RequestInit) => Promise<Response>;
  signal?: AbortSignal;
};

export async function loadData(url: string, { fetch: send, signal }: LoadOptions = {}) {
  if (!publicHostOf(url)) {
    throw new LoadError('address');
  }

  const controller = new AbortController();
  const stop = () => controller.abort();
  let slow = false;

  const timer = setTimeout(() => {
    slow = true;
    stop();
  }, RECIPE_LIMITS.timeout);

  signal?.addEventListener('abort', stop);

  if (signal?.aborted) {
    stop();
  }

  try {
    const response = await (send ?? fetch)(url, { ...REQUEST, signal: controller.signal });

    if (!response.ok) {
      throw new LoadError(response.status === 429 ? 'busy' : 'refused', response.status);
    }

    return parseBody(await readBody(response));
  } catch (error) {
    if (error instanceof LoadError || signal?.aborted) {
      throw error;
    }

    throw new LoadError(slow ? 'slow' : 'offline');
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', stop);
  }
}
