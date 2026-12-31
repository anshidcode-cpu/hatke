import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

function sha256(val?: string): string | undefined {
  if (!val) return undefined;
  const clean = val.trim().toLowerCase();
  if (!clean) return undefined;
  return crypto.createHash('sha256').update(clean).digest('hex');
}

export async function POST(req: NextRequest) {
  try {
    const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
    const accessToken = process.env.META_CAPI_ACCESS_TOKEN;
    if (!pixelId || !accessToken) {
      return NextResponse.json({ forwarded: false, reason: 'Meta CAPI not configured' });
    }

    const body = await req.json();
    const clientIp =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('x-real-ip') ||
      undefined;
    const userAgent = req.headers.get('user-agent') || undefined;

    const u = body.user || {};
    const phoneDigits = u.phone ? String(u.phone).replace(/\D/g, '').slice(-10) : '';
    const normPhone = phoneDigits.length === 10 ? `91${phoneDigits}` : undefined;

    const nameParts = String(u.firstName || '').trim().split(/\s+/);
    const fn = nameParts[0] || undefined;
    const ln = nameParts.length > 1 ? nameParts.slice(1).join(' ') : undefined;

    const userData: Record<string, unknown> = {
      client_ip_address: clientIp,
      client_user_agent: userAgent,
      fbp: body.fbp || undefined,
      fbc: body.fbc || undefined,
      em: u.email ? [sha256(u.email)] : undefined,
      ph: normPhone ? [sha256(normPhone)] : undefined,
      fn: fn ? [sha256(fn)] : undefined,
      ln: ln ? [sha256(ln)] : undefined,
      ct: u.city ? [sha256(u.city)] : undefined,
      st: u.state ? [sha256(u.state)] : undefined,
      zp: u.zip ? [sha256(u.zip)] : undefined,
      country: [sha256('in')],
    };

    const eventPayload: Record<string, unknown> = {
      data: [
        {
          event_name: body.eventName,
          event_time: Math.floor(Date.now() / 1000),
          event_id: body.eventId,
          action_source: 'website',
          event_source_url: body.eventSourceUrl,
          user_data: userData,
          custom_data: {
            currency: body.currency || 'INR',
            value: body.value ?? 0,
            content_ids: body.contentIds || [],
            content_name: body.contentName,
            content_type: 'product',
            num_items: body.numItems,
          },
        },
      ],
    };

    if (process.env.META_TEST_EVENT_CODE) {
      eventPayload.test_event_code = process.env.META_TEST_EVENT_CODE;
    }

    const res = await fetch(
      `https://graph.facebook.com/v20.0/${pixelId}/events?access_token=${encodeURIComponent(accessToken)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventPayload),
      }
    );

    return NextResponse.json({ forwarded: res.ok, status: res.status });
  } catch (err) {
    console.error('Meta CAPI error:', err);
    return NextResponse.json({ forwarded: false }, { status: 500 });
  }
}
