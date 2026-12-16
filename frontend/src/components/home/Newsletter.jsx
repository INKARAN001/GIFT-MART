import { useState } from 'react';
import api from '../../api/api';

// Stricter format: local part + @ + domain with at least one dot, sensible length
const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;
const MAX_EMAIL_LENGTH = 254;

// Common disposable/temporary email domains — blocks obvious fake signups
const DISPOSABLE_DOMAINS = new Set([
  'tempmail.com', 'temp-mail.org', 'guerrillamail.com', 'guerrillamail.org', '10minutemail.com',
  'throwaway.email', 'fakeinbox.com', 'trashmail.com', 'mailinator.com', 'yopmail.com',
  'getnada.com', 'mailnesia.com', 'sharklasers.com', 'guerrillamail.info', 'grr.la',
  'dispostable.com', 'maildrop.cc', 'tempinbox.com', 'mohmal.com', 'emailondeck.com',
  'mintemail.com', 'tempail.com', 'anonymbox.com', 'discard.email', 'tmpeml.com',
]);

function isDisposableEmail(email) {
  const domain = email.split('@')[1]?.toLowerCase();
  return domain ? DISPOSABLE_DOMAINS.has(domain) : true;
}

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState('email'); // 'email' | 'code'
  const [pendingEmail, setPendingEmail] = useState('');
  const [sentCode, setSentCode] = useState(''); // the API returns the code when it could not send the email
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [message, setMessage] = useState('');

  async function handleSendCode(e) {
    e.preventDefault();
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) {
      setStatus('error');
      setMessage('Please enter your email address.');
      return;
    }
    if (trimmed.length > MAX_EMAIL_LENGTH) {
      setStatus('error');
      setMessage('Email address is too long.');
      return;
    }
    if (!EMAIL_REGEX.test(trimmed)) {
      setStatus('error');
      setMessage('Please enter a valid email address.');
      return;
    }
    if (isDisposableEmail(trimmed)) {
      setStatus('error');
      setMessage('Please use a permanent email address (e.g. Gmail, Outlook). Temporary email addresses are not allowed.');
      return;
    }
    setStatus('loading');
    setMessage('');
    setSentCode('');
    try {
      const res = await api.post('/newsletter/send-code', { email: trimmed });
      setPendingEmail(trimmed);
      setStep('code');
      setStatus('idle');
      setMessage('');
      setCode('');
      if (res.data?.code) setSentCode(res.data.code);
      else setSentCode('');
    } catch (err) {
      setStatus('error');
      setMessage(err.response?.data?.message || 'Could not send code. Please try again.');
    }
  }

  async function handleVerify(e) {
    e.preventDefault();
    const trimmedCode = code.trim().replace(/\s/g, '');
    if (!trimmedCode) {
      setStatus('error');
      setMessage('Please enter the code we sent to your email.');
      return;
    }
    setStatus('loading');
    setMessage('');
    try {
      await api.post('/newsletter/verify', { email: pendingEmail, code: trimmedCode });
      setStatus('success');
      setMessage("You're subscribed! We'll be in touch.");
      setStep('email');
      setPendingEmail('');
      setSentCode('');
      setEmail('');
      setCode('');
    } catch (err) {
      setStatus('error');
      setMessage(err.response?.data?.message || 'Invalid or expired code. Please try again or request a new code.');
    }
  }

  async function handleResendCode() {
    setStatus('loading');
    setMessage('');
    try {
      const res = await api.post('/newsletter/send-code', { email: pendingEmail });
      setStatus('idle');
      setMessage('We sent a new code to your email.');
      setCode('');
      if (res.data?.code) setSentCode(res.data.code);
      else setSentCode('');
    } catch (err) {
      setStatus('error');
      setMessage(err.response?.data?.message || 'Could not resend code. Please try again.');
    }
  }

  const loading = status === 'loading';
  const describedBy = message ? 'newsletter-message' : undefined;

  return (
    <section className="s-news">
      <div className="s-wrap s-news__grid">
        <div>
          <h2 className="s-display">Hear about new gifts first</h2>
          <p className="mt-4 max-w-xl">
            {step === 'email'
              ? 'We email when new designs are ready. We will send you a code to confirm your address.'
              : sentCode
                ? `We could not send an email to ${pendingEmail}. Enter this code instead: ${sentCode}`
                : `We sent a 6-digit code to ${pendingEmail}. Check your spam folder if it does not arrive.`}
          </p>
        </div>
        <div>
          {step === 'email' ? (
            <form onSubmit={handleSendCode} noValidate>
              <input type="email" aria-label="Email address" autoComplete="email" placeholder="Your email address" value={email} onChange={(e) => setEmail(e.target.value)} disabled={loading} aria-invalid={status === 'error'} aria-describedby={describedBy} />
              <button type="submit" className="s-btn s-btn--light" disabled={loading}>{loading ? 'Sending…' : 'Send code'}</button>
            </form>
          ) : (
            <>
              <form onSubmit={handleVerify}>
                <input type="text" aria-label="6-digit code" inputMode="numeric" autoComplete="one-time-code" placeholder="6-digit code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} disabled={loading} aria-invalid={status === 'error'} aria-describedby={describedBy} />
                <button type="submit" className="s-btn s-btn--light" disabled={loading}>{loading ? 'Checking…' : 'Confirm'}</button>
              </form>
              <div className="flex flex-wrap gap-x-6 mt-2">
                <button type="button" className="s-news__text" onClick={handleResendCode} disabled={loading}>Resend code</button>
                <button type="button" className="s-news__text" disabled={loading} onClick={() => { setStep('email'); setPendingEmail(''); setCode(''); setSentCode(''); setStatus('idle'); setMessage(''); }}>Use a different email</button>
              </div>
            </>
          )}
          {message && <p id="newsletter-message" role={status === 'error' ? 'alert' : 'status'} className="mt-3 font-medium">{message}</p>}
        </div>
      </div>
    </section>
  );
}
