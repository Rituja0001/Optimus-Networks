import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

const TURNSTILE_SCRIPT_SRC =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

let scriptPromise = null;

function loadTurnstileScript() {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.turnstile && typeof window.turnstile.render === 'function') {
    return Promise.resolve(window.turnstile);
  }
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${TURNSTILE_SCRIPT_SRC}"]`);
      const waitForGlobal = () => {
        const start = Date.now();
        const check = () => {
          if (window.turnstile && typeof window.turnstile.render === 'function') {
            resolve(window.turnstile);
          } else if (Date.now() - start > 8000) {
            scriptPromise = null;
            reject(new Error('Cloudflare Turnstile failed to initialize.'));
          } else {
            window.setTimeout(check, 50);
          }
        };
        check();
      };

      if (existing) {
        waitForGlobal();
        return;
      }

      const script = document.createElement('script');
      script.src = TURNSTILE_SCRIPT_SRC;
      script.async = true;
      script.defer = true;
      script.onload = waitForGlobal;
      script.onerror = () => {
        scriptPromise = null;
        reject(new Error('Failed to load Cloudflare Turnstile script.'));
      };
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}

/**
 * Explicit Cloudflare Turnstile widget supporting invisible/interaction-only checks
 * and imperative fresh token retrieval for single-use multi-step flows.
 */
const TurnstileWidget = forwardRef(function TurnstileWidget(
  { provider, siteKey, theme = 'light', className = '' },
  ref
) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const tokenRef = useRef('');
  const waitersRef = useRef([]);
  const enabled = provider === 'turnstile' && Boolean(siteKey);

  const settleWaiters = (err, tok) => {
    const waiters = waitersRef.current.splice(0);
    for (const w of waiters) {
      window.clearTimeout(w.timer);
      if (err) w.reject(err);
      else w.resolve(tok);
    }
  };

  useEffect(() => {
    if (!enabled || !containerRef.current) return undefined;

    let cancelled = false;
    tokenRef.current = '';

    loadTurnstileScript()
      .then((ts) => {
        if (cancelled || !ts || !containerRef.current) return;
        if (widgetIdRef.current !== null) {
          try {
            ts.remove(widgetIdRef.current);
          } catch {
            // ignore
          }
          widgetIdRef.current = null;
        }
        widgetIdRef.current = ts.render(containerRef.current, {
          sitekey: siteKey,
          theme,
          appearance: 'interaction-only',
          callback: (token) => {
            tokenRef.current = token || '';
            if (token) settleWaiters(null, token);
          },
          'expired-callback': () => {
            tokenRef.current = '';
            settleWaiters(new Error('Security verification expired. Please try again.'));
          },
          'error-callback': () => {
            tokenRef.current = '';
            settleWaiters(new Error('Security verification failed. Please refresh and try again.'));
          },
        });
      })
      .catch((err) => {
        if (!cancelled) settleWaiters(err);
      });

    return () => {
      cancelled = true;
      tokenRef.current = '';
      settleWaiters(new Error('Security widget unmounted.'));
      if (widgetIdRef.current !== null && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore
        }
        widgetIdRef.current = null;
      }
    };
  }, [enabled, siteKey, theme]);

  useImperativeHandle(
    ref,
    () => ({
      async ensureToken() {
        if (!enabled) return '';
        if (tokenRef.current) return tokenRef.current;

        // If the widget was previously rendered and token is empty/expired, trigger a reset
        if (widgetIdRef.current !== null && window.turnstile && waitersRef.current.length === 0) {
          try {
            window.turnstile.reset(widgetIdRef.current);
          } catch {
            // ignore
          }
        }

        return new Promise((resolve, reject) => {
          const timer = window.setTimeout(() => {
            const idx = waitersRef.current.findIndex((w) => w.timer === timer);
            if (idx !== -1) waitersRef.current.splice(idx, 1);
            reject(new Error('Security verification timed out. Please complete the check and try again.'));
          }, 12000);
          waitersRef.current.push({ resolve, reject, timer });
        });
      },
      reset() {
        tokenRef.current = '';
        if (widgetIdRef.current !== null && window.turnstile) {
          try {
            window.turnstile.reset(widgetIdRef.current);
          } catch {
            // ignore
          }
        }
      },
    }),
    [enabled]
  );

  if (!enabled) return null;

  return <div ref={containerRef} className={className} />;
});

export default TurnstileWidget;
