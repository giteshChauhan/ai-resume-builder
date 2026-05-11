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

    switch (provider) {
      case 'openai':
        return callOpenAI(apiKey, model || 'gpt-4o-mini', systemContent, messages);
      case 'gemini':
        return callGemini(apiKey, model || 'gemini-1.5-flash', systemContent, messages);
      case 'anthropic':
        return callAnthropic(apiKey, model || 'claude-3-haiku-20240307', systemContent, messages);
      case 'huggingface':
        return callHuggingFace(apiKey, model, systemContent, messages);
      case 'ollama':
        return callOllama(baseUrl || 'http://localhost:11434', model || 'llama3.2', systemContent, messages);
      default:
        return NextResponse.json({ error: `Unknown provider: ${provider}` }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

async function callOpenAI(
  apiKey: string,
  model: string,
  systemContent: string,
  messages: { role: string; content: string }[]
) {
  if (!apiKey) return NextResponse.json({ error: 'OpenAI API key is required' }, { status: 400 });

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      messages: [{ role: 'system', content: systemContent }, ...messages],
      max_tokens: 1200,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return NextResponse.json({ error: err?.error?.message || 'OpenAI request failed' }, { status: res.status });
  }

  const data = await res.json();
  return NextResponse.json({ content: data.choices[0].message.content });
}

async function callGemini(
  apiKey: string,
  model: string,
  systemContent: string,
  messages: { role: string; content: string }[]
) {
  if (!apiKey) return NextResponse.json({ error: 'Gemini API key is required' }, { status: 400 });

  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemContent }] },
        contents,
        generationConfig: { maxOutputTokens: 1200 },
      }),
    }
  );

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return NextResponse.json({ error: err?.error?.message || 'Gemini request failed' }, { status: res.status });
  }

  const data = await res.json();
  return NextResponse.json({ content: data.candidates[0].content.parts[0].text });
}

async function callAnthropic(
  apiKey: string,
  model: string,
  systemContent: string,
  messages: { role: string; content: string }[]
) {
  if (!apiKey) return NextResponse.json({ error: 'Anthropic API key is required' }, { status: 400 });

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({ model, system: systemContent, messages, max_tokens: 1200 }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return NextResponse.json({ error: err?.error?.message || 'Anthropic request failed' }, { status: res.status });
  }

  const data = await res.json();
  return NextResponse.json({ content: data.content[0].text });
}

async function callHuggingFace(
  apiKey: string,
  model: string,
  systemContent: string,
  messages: { role: string; content: string }[]
) {
  if (!apiKey) return NextResponse.json({ error: 'HuggingFace API key is required' }, { status: 400 });
  if (!model) return NextResponse.json({ error: 'Model name is required for HuggingFace' }, { status: 400 });

  const prompt =
    `System: ${systemContent}\n\n` +
    messages.map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`).join('\n') +
    '\nAssistant:';

  const res = await fetch(`https://api-inference.huggingface.co/models/${model}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ inputs: prompt, parameters: { max_new_tokens: 600, return_full_text: false } }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return NextResponse.json({ error: err?.error || 'HuggingFace request failed' }, { status: res.status });
  }

  const data = await res.json();
  const content = Array.isArray(data) ? data[0]?.generated_text : data.generated_text;
  return NextResponse.json({ content: content || 'No response generated.' });
}

async function callOllama(
  baseUrl: string,
  model: string,
  systemContent: string,
  messages: { role: string; content: string }[]
) {
  const res = await fetch(`${baseUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      messages: [{ role: 'system', content: systemContent }, ...messages],
      stream: false,
    }),
  });

  if (!res.ok) {
    return NextResponse.json(
      { error: 'Ollama request failed — ensure Ollama is running locally.' },
      { status: res.status }
    );
  }

  const data = await res.json();
  return NextResponse.json({ content: data.message.content });
}
