import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const maxDuration = 300; // Allow up to 5 minutes for local LLM inference

const OLLAMA_HOST = process.env.OLLAMA_HOST || 'http://127.0.0.1:11434';

async function forwardToOllama(request, { params }) {
  const resolvedParams = await params;
  const pathSegments = resolvedParams?.path || [];
  const targetPath = Array.isArray(pathSegments) ? pathSegments.join('/') : pathSegments;
  const url = `${OLLAMA_HOST}/api/${targetPath}`;

  try {
    const headers = new Headers();
    headers.set('Content-Type', 'application/json');
    headers.set('ngrok-skip-browser-warning', 'true');

    const options = {
      method: request.method,
      headers,
    };

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      const bodyText = await request.text();
      options.body = bodyText;
    }

    const response = await fetch(url, options);

    // Return the response directly
    const resHeaders = new Headers();
    response.headers.forEach((value, key) => {
      // Don't forward transfer-encoding or content-encoding that might conflict
      if (!['transfer-encoding', 'content-encoding', 'connection'].includes(key.toLowerCase())) {
        resHeaders.set(key, value);
      }
    });
    resHeaders.set('Access-Control-Allow-Origin', '*');

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: resHeaders,
    });
  } catch (error) {
    console.error(`[Ollama Proxy Error] Failed to connect to ${url}:`, error.message);
    return NextResponse.json(
      {
        error: `Cannot connect to Ollama at ${OLLAMA_HOST}. Ensure Ollama is running (run 'ollama serve' in your terminal).`,
        details: error.message,
      },
      { status: 502 }
    );
  }
}

export async function GET(request, context) {
  return forwardToOllama(request, context);
}

export async function POST(request, context) {
  return forwardToOllama(request, context);
}

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}
