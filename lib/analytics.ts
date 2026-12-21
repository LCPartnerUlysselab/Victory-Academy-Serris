export type ConversionEvent =
  | 'click_trial_booking'
  | 'click_resamania'
  | 'click_plan_select'
  | 'click_whatsapp'
  | 'click_phone'
  | 'submit_contact_form'
  | 'click_discipline_discover';

declare global {
  interface Window {
    gtag?: (
      command: 'event' | 'config' | 'consent',
      targetOrName: string,
      params?: Record<string, string | number | boolean>
    ) => void;
    dataLayer?: unknown[];
  }
}

export function trackConversion(
  eventName: ConversionEvent,
  params?: Record<string, string | number | boolean>
) {
  if (typeof window === 'undefined') return;
  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, {
        event_category: 'conversion',
        ...params,
      });
    }
  } catch {
    // Silent failure when analytics is blocked or unconfigured
  }
}
