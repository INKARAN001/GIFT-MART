import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/api';
import CategoryCarousel from '../components/home/CategoryCarousel';

// Category card fallbacks when API has no image (paths under public/photos/)
const FALLBACK_IMAGES = [
  '/photos/flashcards/4.jpeg',
  '/photos/bouquet/gallery/01.jpeg',
  '/photos/frames/frames_1.jpeg',
  '/photos/giftbox/1.jpeg',
];

/** Used only if /api/categories is empty or fails — slugs must match Category documents. */
const STATIC_CATEGORY_FALLBACK = [
  { name: 'Flash Cards', slug: 'flash-cards', tagline: 'Aesthetic', overlay: 'Trending' },
  { name: 'Bouquet', slug: 'bouquets', tagline: 'Hand-picked Elegance', overlay: 'New' },
  { name: 'Frames', slug: 'frames', tagline: 'Preserve Your Memories', overlay: 'Bestseller' },
  { name: 'Gift Box', slug: 'gift-boxes', tagline: 'Pre-curated Perfection', overlay: 'Popular' },
];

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

const HIGHLIGHTS = [
  { icon: 'auto_awesome', title: 'Customizable gifts', text: 'Personalise bouquets, frames & boxes' },
  { icon: 'local_shipping', title: 'Island-wide delivery', text: 'Shipped from our Jaffna studio' },
  { icon: 'lock', title: 'Secure checkout', text: 'Card payments powered by Stripe' },
  { icon: 'travel_explore', title: 'Live order tracking', text: 'Follow your gift on the map' },
];

function isDisposableEmail(email) {
  const domain = email.split('@')[1]?.toLowerCase();
  return domain ? DISPOSABLE_DOMAINS.has(domain) : true;
}

export default function Home() {
  const [shopCategories, setShopCategories] = useState(null);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState('email'); // 'email' | 'code'
  const [pendingEmail, setPendingEmail] = useState('');
  const [sentCode, setSentCode] = useState(''); // when API returns code (e.g. mail not sent), show on screen
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [message, setMessage] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.get('/categories');
        if (!cancelled) setShopCategories(Array.isArray(res.data) ? res.data : []);
      } catch {
        if (!cancelled) setShopCategories([]);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const categoryCards = useMemo(
    () =>
      shopCategories && shopCategories.length > 0
        ? shopCategories.map((cat, idx) => ({
            ...cat,
            image: cat.image || FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length],
            tagline: cat.tagline || cat.description || STATIC_CATEGORY_FALLBACK[idx % STATIC_CATEGORY_FALLBACK.length]?.tagline || '',
            overlay: cat.overlay ?? 'Trending',
          }))
        : STATIC_CATEGORY_FALLBACK.map((cat, idx) => ({
            ...cat,
            image: FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length],
          })),
    [shopCategories]
  );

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

  return (
    <>
      {/* Hero: gradient always visible; video optional (file may be missing in some builds) */}
      <section className="relative w-full overflow-hidden bg-slate-900 md:h-[85vh] h-[70vh] min-h-[320px] flex items-center justify-center">
        <div className="absolute inset-0 z-0 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950" aria-hidden />
        <video
          className="relative z-[1] w-full h-full object-contain md:object-cover"
          autoPlay
          muted
          loop
          playsInline
        >
          <source src="/Beige Simple Welcome Video.mp4" type="video/mp4" />
        </video>
        {/* Trending overlay label — UI/UX focus */}
        <span className="overlay-hero-label">Trending Now</span>
        <div className="absolute bottom-6 left-6 right-6 md:left-8 md:right-8 z-10 text-center">
          <p className="text-white/95 text-sm md:text-base font-semibold uppercase tracking-[0.25em] drop-shadow-lg">Curated for You</p>
        </div>
      </section>

      {/* Shop Collection CTA below video */}
      <section className="flex flex-col items-center gap-10 py-10 px-4 bg-background-light dark:bg-background-dark">
        <Link
          to="/products"
          className="group bg-primary hover:bg-primary/90 text-white px-10 py-4 rounded-full font-bold text-lg shadow-xl shadow-primary/30 hover:shadow-2xl hover:shadow-primary/40 hover:-translate-y-0.5 transition-all inline-flex items-center gap-2"
        >
          Shop Collection
          <span className="material-symbols-outlined transition-transform group-hover:translate-x-1" aria-hidden>arrow_forward</span>
        </Link>

        <ul className="w-full max-w-[1100px] grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4" aria-label="Why shop with Gift Mart">
          {HIGHLIGHTS.map((h, i) => (
            <li
              key={h.title}
              data-reveal
              style={{ '--reveal-delay': `${i * 80}ms` }}
              className="gm-feature-card flex items-start gap-3 rounded-2xl bg-white/80 dark:bg-slate-900/70 backdrop-blur border border-slate-200/70 dark:border-slate-800 p-4 sm:p-5"
            >
              <span className="material-symbols-outlined shrink-0 rounded-xl bg-primary/10 text-primary p-2" aria-hidden>{h.icon}</span>
              <div className="min-w-0">
                <p className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">{h.title}</p>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">{h.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Category carousel */}
      <section id="categories" className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div data-reveal className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div className="max-w-xl">
            <span className="section-label">Curated Categories</span>
            <h3 className="font-serif text-4xl md:text-5xl text-slate-900 dark:text-white">Gifts for every chapter of life</h3>
          </div>
          <Link to="/products" className="text-primary font-bold flex items-center gap-2 group">
            View All Collections
            <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">arrow_forward</span>
          </Link>
        </div>
        <div data-reveal>
          <CategoryCarousel categoryCards={categoryCards} />
        </div>
      </section>

      {/* Call to Action */}
      <section className="bg-primary/5 dark:bg-primary/10 py-16 sm:py-20">
        <div data-reveal className="max-w-4xl mx-auto text-center px-4 sm:px-6">
          <h3 className="font-serif text-4xl md:text-5xl mb-6 text-slate-900 dark:text-white">Join the Art of Giving</h3>
          <p className="text-slate-600 dark:text-slate-400 mb-10 text-lg">
            {step === 'email'
              ? 'Subscribe for exclusive updates, gifting inspiration, and first access to seasonal collections. We\'ll send a verification code to confirm your email.'
              : `We sent a verification code to ${pendingEmail}. Enter it below to confirm your subscription.`}
          </p>

          {step === 'email' ? (
            <form className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto" onSubmit={handleSendCode}>
              <input
                type="email"
                placeholder="Your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={status === 'loading'}
                className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-primary focus:border-primary px-6 py-4 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 disabled:opacity-60"
                aria-invalid={status === 'error'}
                aria-describedby={message ? 'newsletter-message' : undefined}
              />
              <button
                type="submit"
                disabled={status === 'loading'}
                className="bg-primary hover:bg-primary/90 text-white px-8 py-4 rounded-xl font-bold transition-all shadow-lg shadow-primary/20 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {status === 'loading' ? 'Sending code…' : 'Send code'}
              </button>
            </form>
          ) : (
            <>
              {sentCode ? (
                <div className="mb-4 max-w-lg mx-auto rounded-xl border border-amber-200 bg-amber-50 dark:border-amber-900/50 dark:bg-amber-950/40 px-4 py-3 text-center text-sm text-amber-900 dark:text-amber-100">
                  <p className="font-medium">We could not send email to your address.</p>
                  <p className="mt-1 text-amber-800/90 dark:text-amber-200/90">
                    The mail server is not configured or SMTP failed. To send codes by email, run the backend with Gmail app password set (<code className="text-xs bg-amber-100 dark:bg-amber-900/80 px-1 rounded">SPRING_MAIL_USERNAME</code> / <code className="text-xs bg-amber-100 dark:bg-amber-900/80 px-1 rounded">SPRING_MAIL_PASSWORD</code>), then restart and try again.
                  </p>
                  <p className="mt-3 text-slate-700 dark:text-slate-300">
                    Temporary code (only if email fails):{' '}
                    <strong className="text-primary font-mono text-lg tracking-widest">{sentCode}</strong>
                  </p>
                </div>
              ) : (
                <p className="mb-4 text-center text-slate-600 dark:text-slate-400 text-sm">
                  Check your inbox and spam folder — the code should arrive within a minute.
                </p>
              )}
              <form className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto" onSubmit={handleVerify}>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="Enter 6-digit code"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  disabled={status === 'loading'}
                  className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-primary focus:border-primary px-6 py-4 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 disabled:opacity-60 text-center text-xl tracking-[0.4em] font-mono"
                  maxLength={6}
                  aria-invalid={status === 'error'}
                  aria-describedby={message ? 'newsletter-message' : undefined}
                />
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="bg-primary hover:bg-primary/90 text-white px-8 py-4 rounded-xl font-bold transition-all shadow-lg shadow-primary/20 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {status === 'loading' ? 'Verifying…' : 'Confirm'}
                </button>
              </form>
            </>
          )}

          {step === 'code' && (
            <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 text-sm">
              <button
                type="button"
                onClick={handleResendCode}
                disabled={status === 'loading'}
                className="text-primary font-medium hover:underline disabled:opacity-60"
              >
                Resend code
              </button>
              <button
                type="button"
                onClick={() => { setStep('email'); setPendingEmail(''); setCode(''); setSentCode(''); setStatus('idle'); setMessage(''); }}
                disabled={status === 'loading'}
                className="text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 disabled:opacity-60"
              >
                Use a different email
              </button>
            </div>
          )}

          {message && (
            <p
              id="newsletter-message"
              role="alert"
              className={`mt-4 text-sm ${status === 'success' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}
            >
              {message}
            </p>
          )}
        </div>
      </section>
    </>
  );
}
