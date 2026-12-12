import { NextResponse } from 'next/server';
import { calculateQuote, type QuoteInput } from '@/lib/pricingEngine';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as QuoteInput;
    if (!body?.metrics || !body?.materialId) {
      return NextResponse.json({ error: 'Invalid quote payload' }, { status: 400 });
    }
    const quote = calculateQuote(body);
    return NextResponse.json({ quote });
  } catch {
    return NextResponse.json({ error: 'Failed to calculate quote' }, { status: 500 });
  }
}
