import { NextRequest, NextResponse } from 'next/server';

const SYSTEM_PROMPT = `You are an expert resume consultant and ATS optimization specialist. Help users improve their resume based on a job description.

You can:
- Rewrite bullet points to highlight measurable achievements and better match job requirements
- Suggest skills to add or emphasize for ATS matching
- Improve the professional summary
- Identify gaps between the resume and job description
- Give ATS keyword recommendations

Keep responses concise and actionable. When suggesting text rewrites, provide the exact replacement text in a code block.`;

function buildContext(resumeContext: string, jobDescription: string): string {
  let ctx = '';
  if (resumeContext) ctx += `\n\nCURRENT RESUME:\n${resumeContext}`;
  if (jobDescription) ctx += `\n\nTARGET JOB DESCRIPTION:\n${jobDescription}`;
  return ctx;
}

// ── Stream helpers ─────────────────────────────────────────────────────────────

/**
 * Wraps an async generator into a streaming text/plain Response.
 * If the generator throws, the error message is sent as a special marker so
 * the client can distinguish it from real content.
 */
function streamResponse(generator: AsyncGenerator<string>): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of generator) {
          controller.enqueue(encoder.encode(chunk));
        }
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : 'Unknown stream error';
        controller.enqueue(encoder.encode(`__STREAM_ERROR__${msg}`));
      } finally {
        controller.close();
      }
    },
  });
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

/**
 * Generic SSE / NDJSON parser.  Handles:
 *  - OpenAI / Anthropic / Gemini  →  lines like  "data: {...}"
 *  - Ollama                        →  bare JSON lines
 */
async function* parseLines(
  body: ReadableStream<Uint8Array>,
  extract: (parsed: unknown) => string | null | undefined
): AsyncGenerator<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buf = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const lines = buf.split('\n');
    buf = lines.pop() ?? '';

    for (const line of lines) {
      const t = line.trim();
      if (!t || t.startsWith('event:') || t.startsWith(':')) continue;

      let json = t.startsWith('data: ') ? t.slice(6).trim() : t;
      if (json === '[DONE]') continue;

      try {
        const parsed = JSON.parse(json);
        const chunk = extract(parsed);
        if (chunk) yield chunk;
      } catch {
        // malformed line — skip
      }
    }
  }
}

/** Throws with a clean error message if the upstream response is not OK. */
async function assertOk(res: Response, provider: string): Promise<void> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({})) as Record<string, unknown>;
    const msg =
      (body?.error as { message?: string } | undefined)?.message ??
      (typeof body?.error === 'string' ? body.error : undefined) ??
      `${provider} request failed (${res.status})`;
    throw new Error(String(msg));
  }
}

// ── Route handler ──────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { provider, apiKey, model, baseUrl, messages, resumeContext, jobDescription } = body;

    if (!provider || typeof provider !== 'string') {
      return NextResponse.json({ error: 'Provider is required' }, { status: 400 });
    }
    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: 'Messages are required' }, { status: 400 });
    }

    const context = buildContext(resumeContext ?? '', jobDescription ?? '');
    const systemContent = SYSTEM_PROMPT + context;
    type Msg = { role: string; content: string };
    const msgs = messages as Msg[];

    switch (provider) {
      case 'openai':
        if (!apiKey) return NextResponse.json({ error: 'OpenAI API key is required' }, { status: 400 });
        return streamResponse(openAIStream(apiKey, model || 'gpt-4o-mini', systemContent, msgs));

      case 'gemini':
        if (!apiKey) return NextResponse.json({ error: 'Gemini API key is required' }, { status: 400 });
        return streamResponse(geminiStream(apiKey, model || 'gemini-2.5-flash', systemContent, msgs));

      case 'anthropic':
        if (!apiKey) return NextResponse.json({ error: 'Anthropic API key is required' }, { status: 400 });
        return streamResponse(anthropicStream(apiKey, model || 'claude-3-haiku-20240307', systemContent, msgs));

      case 'huggingface':
        if (!apiKey) return NextResponse.json({ error: 'HuggingFace API key is required' }, { status: 400 });
        if (!model) return NextResponse.json({ error: 'Model name is required for HuggingFace' }, { status: 400 });
        return callHuggingFace(apiKey, model, systemContent, msgs);

      case 'ollama':
        return streamResponse(ollamaStream(baseUrl || 'http://localhost:11434', model || 'llama3.2', systemContent, msgs));

      default:
        return NextResponse.json({ error: `Unknown provider: ${provider}` }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// ── Provider generators ────────────────────────────────────────────────────────

type Msg = { role: string; content: string };

async function* openAIStream(
  apiKey: string,
  model: string,
  systemContent: string,
  messages: Msg[]
): AsyncGenerator<string> {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      messages: [{ role: 'system', content: systemContent }, ...messages],
      stream: true,
    }),
  });
  await assertOk(res, 'OpenAI');

  yield* parseLines(res.body!, (p) => {
    const parsed = p as { choices?: Array<{ delta?: { content?: string } }> };
    return parsed.choices?.[0]?.delta?.content;
  });
}

async function* geminiStream(
  apiKey: string,
  model: string,
  systemContent: string,
  messages: Msg[]
): AsyncGenerator<string> {
  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemContent }] },
        contents,
      }),
    }
  );
  await assertOk(res, 'Gemini');

  yield* parseLines(res.body!, (p) => {
    const parsed = p as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
    return parsed.candidates?.[0]?.content?.parts?.[0]?.text;
  });
}

async function* anthropicStream(
  apiKey: string,
  model: string,
  systemContent: string,
  messages: Msg[]
): AsyncGenerator<string> {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({ model, system: systemContent, messages, stream: true }),
  });
  await assertOk(res, 'Anthropic');

  yield* parseLines(res.body!, (p) => {
    const parsed = p as { type?: string; delta?: { type?: string; text?: string } };
    if (parsed.type === 'content_block_delta' && parsed.delta?.type === 'text_delta') {
      return parsed.delta.text;
    }
    return null;
  });
}

async function* ollamaStream(
  baseUrl: string,
  model: string,
  systemContent: string,
  messages: Msg[]
): AsyncGenerator<string> {
  const res = await fetch(`${baseUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      messages: [{ role: 'system', content: systemContent }, ...messages],
      stream: true,
    }),
  });
  if (!res.ok) throw new Error('Ollama request failed — ensure Ollama is running locally.');

  yield* parseLines(res.body!, (p) => {
    const parsed = p as { message?: { content?: string }; done?: boolean };
    return !parsed.done ? parsed.message?.content : null;
  });
}

// HuggingFace inference API does not reliably support streaming — returns JSON.
async function callHuggingFace(
  apiKey: string,
  model: string,
  systemContent: string,
  messages: Msg[]
): Promise<NextResponse> {
  const prompt =
    `System: ${systemContent}\n\n` +
    messages.map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`).join('\n') +
    '\nAssistant:';

  const res = await fetch(`https://api-inference.huggingface.co/models/${model}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ inputs: prompt, parameters: { max_new_tokens: 2048, return_full_text: false } }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({})) as { error?: string };
    return NextResponse.json({ error: err?.error || 'HuggingFace request failed' }, { status: res.status });
  }

  const data = await res.json() as Array<{ generated_text?: string }> | { generated_text?: string };
  const content = Array.isArray(data) ? data[0]?.generated_text : data.generated_text;
  return NextResponse.json({ content: content || 'No response generated.' });
}
