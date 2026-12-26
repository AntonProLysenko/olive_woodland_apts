import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import ReCAPTCHA from 'react-google-recaptcha';

const loadError = 'Verification could not load. Close this window and refresh the page to try again.';

export default function CaptchaModal({ siteKey, onClose, onVerified }) {
  const cancelButton = useRef(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const previousFocus = document.activeElement;
    const app = document.getElementById('root');
    const wasInert = app?.inert;
    if (app) app.inert = true;
    cancelButton.current.focus();

    const handleKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('keydown', handleKey);
      if (app) app.inert = wasInert;
      previousFocus?.focus();
    };
  }, [onClose]);

  useEffect(() => {
    if (isReady) return;
    const timeout = setTimeout(() => setError(loadError), 12_000);
    return () => clearTimeout(timeout);
  }, [isReady]);

  return createPortal(


    <div className="captcha-backdrop">
      <section className="captcha-dialog" role="dialog" aria-modal="true" aria-labelledby="captcha-title">
        <h2 id="captcha-title">Verify you’re human</h2>
        <p>Your message will be sent automatically after verification.</p>
        {!isReady && !error && <p role="status">Loading verification…</p>}
        <ReCAPTCHA
          sitekey={siteKey}
          size={window.matchMedia('(max-width: 360px)').matches ? 'compact' : 'normal'}
          asyncScriptOnLoad={({ errored }) => {
            setIsReady(!errored);
            setError(errored ? loadError : '');
          }}
          onChange={(token) => {
            if (cancelButton.current && token) onVerified(token);
          }}
          onExpired={() => setError('Verification expired. Please verify again.')}
          onErrored={() => setError(loadError)}
        />
        {error && <p role="alert">{error}</p>}
        <button type="button" ref={cancelButton} onClick={onClose}>Cancel</button>
      </section>
    </div>,
    document.body

    
  );
}
