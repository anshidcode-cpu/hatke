export type TrackingEventName = 'ViewContent' | 'AddToCart' | 'InitiateCheckout' | 'Purchase';

interface TrackPayload {
  eventName: TrackingEventName;
  eventId?: string;
  value?: number;
  currency?: string;
  contentIds?: string[];
  contentName?: string;
  numItems?: number;
  user?: {
    email?: string;
    phone?: string;
    firstName?: string;
    city?: string;
    state?: string;
    zip?: string;
  };
}

function getCookie(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
  return match ? decodeURIComponent(match[2]) : undefined;
}

export function trackCommerceEvent(payload: TrackPayload) {
  if (typeof window === 'undefined') return;
  const eventId =
    payload.eventId || `${payload.eventName}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  // 1. Browser Meta Pixel (if loaded)
  const w = window as unknown as {
    fbq?: (...args: unknown[]) => void;
    gtag?: (...args: unknown[]) => void;
  };
  if (typeof w.fbq === 'function') {
    w.fbq(
      'track',
      payload.eventName,
      {
        value: payload.value ?? 0,
        currency: payload.currency || 'INR',
        content_ids: payload.contentIds || [],
        content_name: payload.contentName,
        content_type: 'product',
        num_items: payload.numItems,
      },
      { eventID: eventId }
    );
  }

  // 2. GA4 e-commerce event (if loaded)
  if (typeof w.gtag === 'function') {
    const gaMap: Record<TrackingEventName, string> = {
      ViewContent: 'view_item',
      AddToCart: 'add_to_cart',
      InitiateCheckout: 'begin_checkout',
      Purchase: 'purchase',
    };
    w.gtag('event', gaMap[payload.eventName], {
      transaction_id: eventId,
      value: payload.value ?? 0,
      currency: 'INR',
    });
  }

  // 3. Server-side Meta Conversions API (CAPI) deduplicated on (event_name, event_id)
  fetch('/api/tracking/meta-capi', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    keepalive: true,
    body: JSON.stringify({
      ...payload,
      eventId,
      eventSourceUrl: window.location.href,
      fbp: getCookie('_fbp'),
      fbc: getCookie('_fbc'),
    }),
  }).catch(() => {
    // non-blocking analytics
  });
}
