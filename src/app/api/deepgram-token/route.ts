import { NextResponse } from 'next/server';
import { DeepgramClient } from '@deepgram/sdk';

export async function POST() {
  try {
    const apiKey = process.env.DEEPGRAM_API_KEY;
    if (!apiKey) {
      console.error('Deepgram API key is missing from environment variables.');
      return NextResponse.json({ error: 'Deepgram API Key not configured' }, { status: 500 });
    }

    // Try using the official SDK (v5+)
    try {
      const deepgram = new DeepgramClient({ apiKey });
      // Generate a temporary token with a 5-minute TTL
      const result = await deepgram.auth.v1.tokens.grant({
        ttl_seconds: 300
      });

      if (result?.access_token) {
        return NextResponse.json({ token: result.access_token });
      }
      console.warn('Deepgram SDK token grant returned empty result, trying fallback');
    } catch (sdkError) {
      console.warn('Deepgram SDK token grant threw an error, trying fallback:', sdkError);
    }

    // Fallback: Direct API request to Deepgram's auth endpoint
    const response = await fetch('https://api.deepgram.com/v1/auth/grant', {
      method: 'POST',
      headers: {
        'Authorization': `Token ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ttl_seconds: 300 }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Deepgram API returned status ${response.status}: ${errText}`);
    }

    const data = await response.json();
    if (!data.access_token) {
      throw new Error('No access_token found in Deepgram auth grant response.');
    }

    return NextResponse.json({ token: data.access_token });
  } catch (err: unknown) {
    console.error('Error in deepgram-token endpoint:', err);
    const message = err instanceof Error ? err.message : 'Internal Server Error';
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
