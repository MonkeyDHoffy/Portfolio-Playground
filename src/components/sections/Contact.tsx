import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { SectionLabel } from '../ui/SectionLabel';
import { SpotlightReactiveText } from '../ui/SpotlightReactiveText';
import { EMERALD, MINT, TANGERINE } from '../../styles/palette';

const LINE  = 'rgba(255,255,255,0.12)';
const DIM   = 'rgba(255,255,255,0.6)';

type ToastType = 'success' | 'error';
type Toast = { id: number; type: ToastType; message: string };
type FormState = { name: string; email: string; message: string; company: string };
/** Validation errors keyed by field name. Present only when a field is invalid. */
type FormErrors = { name?: string; email?: string; message?: string };
/**
 * Payload of the custom event `flug:record`, dispatched by the game section after a new record.
 * Contact listens for this event and writes the record into the message field.
 */
type FlugRecordEventDetail = {
  /** Full message that is typed character-by-character into an empty message field. */
  message: string;
  /** Short line that is appended instead when the visitor has already written something. */
  postscript: string;
};

const TYPING_SPEED_MS = 22;
const POSTSCRIPT_RE = /\n*PS: [^\n]*$/;
const TOAST_DURATION = 4600;
const API_ENDPOINT = 'https://api.hoffja.de/api/send-mail';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const emptyForm = (): FormState => ({ name: '', email: '', message: '', company: '' });

const contactLinkStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 10,
  width: 'fit-content',
  background: `linear-gradient(90deg, ${EMERALD}, ${MINT})`,
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  textDecoration: 'none',
  fontSize: 16,
  fontWeight: 700,
  letterSpacing: '-0.01em',
  lineHeight: 1.4,
  paddingBottom: 3,
  borderBottom: '1px solid transparent',
  borderImage: `linear-gradient(90deg, ${EMERALD}, ${MINT}) 1`,
  textShadow: '0 0 18px rgba(16,185,129,0.12)',
  transition: 'filter 180ms ease, transform 180ms ease',
};

const onContactLinkEnter = (e: React.MouseEvent<HTMLAnchorElement>) => {
  e.currentTarget.style.transform = 'translateX(2px)';
  e.currentTarget.style.filter = 'brightness(1.08)';
};
const onContactLinkLeave = (e: React.MouseEvent<HTMLAnchorElement>) => {
  e.currentTarget.style.transform = 'translateX(0)';
  e.currentTarget.style.filter = 'none';
};

/** POSTs the contact form payload to the API. Throws on non-OK responses. */
async function submit(payload: Omit<FormState, 'company'> & { company: '' }) {
  const res = await fetch(API_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Request failed');
  return res;
}

export function Contact() {
  const { t } = useLang();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [sending, setSending] = useState(false);
  const [formGlow, setFormGlow] = useState(false);

  useEffect(() => {
    return () => { document.body.classList.remove('contact-form-hovered'); };
  }, []);
  const [toast, setToast] = useState<Toast | null>(null);
  const typingIntervalRef = useRef<number | null>(null);
  const typingActiveRef = useRef(false);
  const messageFieldRef = useRef<HTMLTextAreaElement | null>(null);
  const messageRef = useRef('');
  const lastRecordTextRef = useRef('');
  const viewportTimerRef = useRef<number[]>([]);

  const stopTypingAnimation = useCallback(() => {
    if (typingIntervalRef.current !== null) {
      window.clearInterval(typingIntervalRef.current);
      typingIntervalRef.current = null;
    }
    typingActiveRef.current = false;
  }, []);

  const clearViewportTimers = useCallback(() => {
    viewportTimerRef.current.forEach((timer) => window.clearTimeout(timer));
    viewportTimerRef.current = [];
  }, []);

  const alignMessageField = useCallback((focusField: boolean) => {
    const textarea = messageFieldRef.current;
    if (!textarea) return;

    clearViewportTimers();

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const initialBehavior: ScrollBehavior = prefersReducedMotion ? 'auto' : 'smooth';
    const snapToField = (behavior: ScrollBehavior) => {
      textarea.scrollIntoView({ behavior, block: 'center', inline: 'nearest' });
    };

    snapToField(initialBehavior);

    if (focusField) {
      const focusTimer = window.setTimeout(() => {
        try {
          textarea.focus({ preventScroll: true });
        } catch {
          textarea.focus();
        }
        const len = textarea.value.length;
        textarea.setSelectionRange(len, len);
        snapToField('auto');
      }, prefersReducedMotion ? 0 : 140);
      viewportTimerRef.current.push(focusTimer);
    }

    [220, 420].forEach((delay) => {
      const timer = window.setTimeout(() => snapToField('auto'), prefersReducedMotion ? 0 : delay);
      viewportTimerRef.current.push(timer);
    });
  }, [clearViewportTimers]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), TOAST_DURATION);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (type: ToastType, message: string) =>
    setToast({ id: Date.now(), type, message });

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name === 'message' && typingActiveRef.current) {
      stopTypingAnimation();
    }
    setForm((prev) => ({ ...prev, [name]: value }));

    if (name === 'name' || name === 'email' || name === 'message') {
      setErrors((prev) => {
        if (name === 'email') {
          if (!value.trim()) return { ...prev, email: undefined };
          return EMAIL_RE.test(value.trim()) ? { ...prev, email: undefined } : prev;
        }
        return { ...prev, [name]: undefined };
      });
    }
  };

  useEffect(() => {
    messageRef.current = form.message;
  }, [form.message]);

  useEffect(() => {
    const onRecord = (event: Event) => {
      const detail = (event as CustomEvent<FlugRecordEventDetail>).detail;
      if (!detail?.message) return;

      const wasTyping = typingActiveRef.current;
      stopTypingAnimation();

      // Eigener Text der Besucherin oder des Besuchers bleibt stehen, der Rekord kommt als PS dazu.
      const own = messageRef.current.replace(POSTSCRIPT_RE, '').trim();
      if (own && !wasTyping && own !== lastRecordTextRef.current) {
        setForm((prev) => ({ ...prev, message: `${own}\n\n${detail.postscript}` }));
        return;
      }

      const fullText = detail.message;
      lastRecordTextRef.current = fullText;
      setForm((prev) => ({ ...prev, message: '' }));
      let i = 0;
      typingActiveRef.current = true;

      typingIntervalRef.current = window.setInterval(() => {
        i += 1;
        setForm((prev) => ({ ...prev, message: fullText.slice(0, i) }));
        if (i >= fullText.length) stopTypingAnimation();
      }, TYPING_SPEED_MS);
    };

    const onGoToMessage = () => alignMessageField(true);

    window.addEventListener('flug:record', onRecord);
    window.addEventListener('flug:go-to-message', onGoToMessage);
    return () => {
      window.removeEventListener('flug:record', onRecord);
      window.removeEventListener('flug:go-to-message', onGoToMessage);
      stopTypingAnimation();
      clearViewportTimers();
    };
  }, [alignMessageField, clearViewportTimers, stopTypingAnimation]);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSending(true);
    setToast(null);

    if (form.company.trim().length > 0) {
      setSending(false);
      return; // honeypot
    }

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      message: form.message.trim(),
      company: '' as const,
    };

    const nextErrors: FormErrors = {};
    if (!payload.name) nextErrors.name = 'required';
    if (!payload.email) nextErrors.email = 'required';
    else if (!EMAIL_RE.test(payload.email)) nextErrors.email = 'invalid email';
    if (!payload.message) nextErrors.message = 'required';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      showToast('error', t('contact.form.error'));
      setSending(false);
      return;
    }

    setErrors({});

    try {
      await submit(payload);
      showToast('success', t('contact.form.success'));
      setForm(emptyForm());
    } catch (err) {
      console.error('Contact form failed', err);
      showToast('error', t('contact.form.error'));
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" style={{ padding: 'clamp(48px, 8vw, 64px) 40px', position: 'relative', zIndex: 1 }}>
      <div style={{ maxWidth: 1180, margin: '0 auto' }}>
        <div className="contact-grid" style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 80,
          alignItems: 'start',
        }}>
          <div>
            <SectionLabel n={t('contact.index')} text={t('contact.label')} />
            <h2 style={{
              fontSize: 'clamp(40px, 6vw, 88px)', fontWeight: 800, lineHeight: 1,
              letterSpacing: '-0.03em', margin: '0 0 24px',
            }}>
              {t('contact.titleA')}{' '}
              <SpotlightReactiveText text={t('contact.titleB')} radius={260} />.
            </h2>
            <p style={{ fontSize: 19, lineHeight: 1.55, color: 'rgba(255,255,255,0.85)', margin: '0 0 16px' }}>
              {t('contact.blurb')}
            </p>
            <div style={{ display: 'grid', gap: 10, margin: '0 0 32px' }}>
              <a href="mailto:hoffjannik95@gmail.com" style={contactLinkStyle} onMouseEnter={onContactLinkEnter} onMouseLeave={onContactLinkLeave}>
                <span style={{ fontSize: 13, fontFamily: 'var(--ff-mono)', letterSpacing: '0.08em' }}>MAIL</span>
                hoffjannik95@gmail.com
              </a>
              <a href="https://www.linkedin.com/in/jannik-hoff/" target="_blank" rel="noreferrer" style={contactLinkStyle} onMouseEnter={onContactLinkEnter} onMouseLeave={onContactLinkLeave}>
                <span style={{ fontSize: 13, fontFamily: 'var(--ff-mono)', letterSpacing: '0.08em' }}>LINKEDIN</span>
                linkedin.com/in/jannik-hoff
              </a>
              <a href="https://github.com/MonkeyDHoffy" target="_blank" rel="noreferrer" style={contactLinkStyle} onMouseEnter={onContactLinkEnter} onMouseLeave={onContactLinkLeave}>
                <span style={{ fontSize: 13, fontFamily: 'var(--ff-mono)', letterSpacing: '0.08em' }}>GITHUB</span>
                github.com/MonkeyDHoffy
              </a>
            </div>
          </div>

          <div
            style={{ position: 'relative', alignSelf: 'stretch' }}
            onMouseEnter={() => { setFormGlow(true); document.body.classList.add('contact-form-hovered'); }}
            onMouseLeave={() => { setFormGlow(false); document.body.classList.remove('contact-form-hovered'); }}
          >
            <div
              aria-hidden
              style={{
                position: 'absolute',
                inset: -6,
                borderRadius: 26,
                pointerEvents: 'none',
                zIndex: 10,
                opacity: formGlow ? 1 : 0,
                transition: 'opacity 0.4s ease',
                boxShadow: '0 0 0 1px rgba(245,130,32,0.25), 0 0 32px 8px rgba(245,130,32,0.3), 0 0 80px 20px rgba(245,130,32,0.14)',
                animation: formGlow ? 'element-aura-breathe 3.2s ease-in-out infinite' : 'none',
              }}
            />
          <form onSubmit={onSubmit} noValidate className="contact-form" style={{
            display: 'flex', flexDirection: 'column', gap: 18,
            padding: 28,
            background: 'rgba(255,255,255,0.03)',
            border: `1px solid ${LINE}`,
            borderRadius: 20,
            alignSelf: 'stretch',
          }}>
            <input
              type="text" name="company" value={form.company} onChange={onChange}
              tabIndex={-1} autoComplete="off" aria-hidden="true"
              style={{ position: 'absolute', left: -9999, width: 1, height: 1, opacity: 0, pointerEvents: 'none' }}
            />
            <Field
              placeholder={errors.name ?? t('contact.form.namePh')}
              name="name" type="text" value={form.name}
              onChange={onChange} autoComplete="name" required hasError={Boolean(errors.name)}
            />
            <Field
              placeholder={errors.email ?? t('contact.form.emailPh')}
              name="email" type="email" value={form.email}
              onChange={onChange} autoComplete="email" required hasError={Boolean(errors.email)}
            />
            <Field
              placeholder={errors.message ?? t('contact.form.messagePh')}
              name="message" value={form.message}
              onChange={onChange} textarea rows={5} required hasError={Boolean(errors.message)} spellCheck={false}
              textareaRef={messageFieldRef}
            />
            <button
              type="submit" disabled={sending}
              className="cta-fx cta-emerald"
              style={{
                alignSelf: 'flex-start',
                marginTop: 'auto',
                padding: '14px 28px',
                background: EMERALD, color: '#000',
                borderRadius: 999, fontWeight: 700, fontSize: 15,
                border: '2px solid #000',
                boxShadow: '4px 4px 0 #000',
                cursor: sending ? 'wait' : 'pointer',
                opacity: sending ? 0.7 : 1,
              }}
            >
              {sending ? t('contact.form.sending') : t('contact.form.submit')}
            </button>
          </form>
          </div>
        </div>
      </div>

      {toast && (
        <div
          role={toast.type === 'success' ? 'status' : 'alert'}
          aria-live={toast.type === 'success' ? 'polite' : 'assertive'}
          style={{
            position: 'fixed', bottom: 24, right: 24, maxWidth: 360,
            padding: '16px 20px', paddingRight: 40,
            background: '#16161A',
            border: '2px solid #000',
            borderLeft: `6px solid ${toast.type === 'success' ? EMERALD : TANGERINE}`,
            borderRadius: 14,
            boxShadow: '6px 6px 0 #000',
            zIndex: 100,
            animation: 'vc-toast-in 400ms cubic-bezier(.22,.9,.3,1)',
          }}
        >
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>
            {toast.type === 'success' ? t('contact.form.statusOk') : t('contact.form.statusErr')}
          </div>
          <div style={{ fontSize: 13, color: DIM, lineHeight: 1.5 }}>{toast.message}</div>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label={t('contact.form.dismiss')}
            style={{
              position: 'absolute', top: 8, right: 12,
              fontSize: 20, lineHeight: 1, color: DIM, background: 'none', border: 'none', cursor: 'pointer',
            }}
          >×</button>
        </div>
      )}

      <style>{`
        @media (min-width: 861px) {
          .contact-form {
            min-height: 100%;
          }

          .contact-form textarea[name="message"] {
            min-height: 220px !important;
            flex: 1 1 auto;
          }
        }

        @media (max-width: 860px) {
          .contact-grid { grid-template-columns: 1fr !important; gap: 48px !important; }
        }
        @keyframes vc-toast-in {
          from { transform: translateY(20px); opacity: 0; }
          to   { transform: none;              opacity: 1; }
        }
      `}</style>
    </section>
  );
}

/**
 * Unified form field — renders either an `<input>` or a `<textarea>`.
 * Applies teal focus styling and red error styling automatically.
 */
function Field({
  placeholder, name, type = 'text', value, onChange, required, autoComplete, textarea, rows, hasError, spellCheck,
  textareaRef,
}: {
  placeholder: string;
  name: string;
  type?: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  required?: boolean;
  autoComplete?: string;
  /** When true, renders a `<textarea>` instead of an `<input>`. */
  textarea?: boolean;
  rows?: number;
  /** Highlights the field border and background in tangerine. */
  hasError?: boolean;
  spellCheck?: boolean;
  textareaRef?: React.Ref<HTMLTextAreaElement>;
}) {
  const base: React.CSSProperties = {
    width: '100%',
    background: hasError ? 'rgba(245,130,32,0.08)' : 'rgba(255,255,255,0.04)',
    border: `1px solid ${hasError ? TANGERINE : LINE}`,
    borderRadius: 12,
    padding: '14px 16px',
    fontSize: 15,
    color: '#fff',
    fontFamily: 'inherit',
    transition: 'border-color 150ms ease, background 150ms ease',
    outline: 'none',
    resize: 'vertical' as const,
  };
  const common = {
    name, value, onChange, placeholder, required, spellCheck,
    onFocus: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      e.currentTarget.style.borderColor = EMERALD;
      e.currentTarget.style.background = 'rgba(16,185,129,0.06)';
    },
    onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      e.currentTarget.style.borderColor = hasError ? TANGERINE : LINE;
      e.currentTarget.style.background = hasError ? 'rgba(245,130,32,0.08)' : 'rgba(255,255,255,0.04)';
    },
  };
  return textarea
    ? <textarea {...common} ref={textareaRef} rows={rows ?? 4} style={{ ...base, minHeight: 130, scrollMarginTop: 120 }} />
    : <input {...common} type={type} autoComplete={autoComplete} style={base} />;
}
