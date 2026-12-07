import React, { useState } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { CONTACT_EMAIL, FORMSPREE_ENDPOINT, PAGE_HERO_IMAGES, PageRoute } from '../data/agencyData';
import { PageHero } from '../components/PageHero';
import { LiquidButton } from '../components/LiquidButton';
import { FluidLink } from '../components/FluidLink';
import { SubmissionModal, SubmissionModalState } from '../components/SubmissionModal';

interface ContactPageProps {
  onNavigate: (route: PageRoute) => void;
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onNavigate }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modal, setModal] = useState<SubmissionModalState | null>(null);

  const hero = PAGE_HERO_IMAGES['/contact'];

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (name.trim().length < 2) {
      nextErrors.name = 'Enter your full name (at least 2 characters).';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (message.trim().length < 10) {
      nextErrors.message = 'Enter a message of at least 10 characters for our developer.';
    }
    return nextErrors;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    const validationErrors = validate();
    setErrors(validationErrors);
    const errorMessages = Object.values(validationErrors).filter(Boolean) as string[];

    if (errorMessages.length > 0) {
      setModal({
        open: true,
        type: 'error',
        title: 'Unable to send developer message',
        message: 'Please fix the highlighted fields before submitting:',
        details: errorMessages.map((msg, idx) => ({
          label: `Issue ${idx + 1}`,
          value: msg,
        })),
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const lastContactSubmit = localStorage.getItem('weblopk_last_contact_submit');
      const now = Date.now();
      if (lastContactSubmit) {
        const elapsedSeconds = Math.floor((now - Number(lastContactSubmit)) / 1000);
        if (elapsedSeconds < 60) {
          const remaining = 60 - elapsedSeconds;
          setIsSubmitting(false);
          setModal({
            open: true,
            type: 'error',
            title: 'Rate Limit Notice',
            message: `Anti-spam protection active: You can only submit 1 message per minute. Please wait ${remaining} seconds before submitting again.`,
          });
          return;
        }
      }

      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          formType: 'Contact a Developer',
          _subject: `weblopk Developer Message: ${name.trim()}`,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || 'Not provided',
          message: message.trim(),
        }),
      });

      if (response.ok) {
        localStorage.setItem('weblopk_last_contact_submit', String(Date.now()));
        const sentName = name.trim();
        const sentEmail = email.trim();
        const sentPhone = phone.trim();

        setName('');
        setEmail('');
        setPhone('');
        setMessage('');
        setErrors({});

        setModal({
          open: true,
          type: 'success',
          title: 'Message sent to our developer',
          message:
            'Your message has been delivered to our engineering desk. A senior developer will reply shortly.',
          details: [
            { label: 'Name', value: sentName },
            { label: 'Email', value: sentEmail },
            ...(sentPhone ? [{ label: 'Phone / WhatsApp', value: sentPhone }] : []),
          ],
        });
      } else {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
          errors?: Array<{ message?: string }>;
        } | null;
        const errMsg =
          data?.errors?.map((item) => item.message).filter(Boolean).join(', ') ||
          data?.error ||
          'Form submission failed. Please try again in a moment.';

        setModal({
          open: true,
          type: 'error',
          title: 'Submission error',
          message: errMsg,
        });
      }
    } catch {
      setModal({
        open: true,
        type: 'error',
        title: 'Network error',
        message:
          'We could not reach the submission service. Please check your internet connection and retry.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      {/* Hero Section with Background Image */}
      <PageHero
        imageSrc={hero.src}
        imageAlt={hero.alt}
        kicker="Direct Engineering Desk · Worldwide"
        kickerClassName="text-amber-300"
        title="Contact a developer directly."
        subtitle="Have a technical question, architecture query, or quick note for an engineer? Message a senior developer directly or switch to our project builder for full scoping."
      >
        <FluidLink
          darkSurface
          href="/start-project"
          onClick={() => onNavigate('/start-project')}
          className="text-sm font-semibold"
        >
          Planning a Full Build? Go to Start a Project
        </FluidLink>
      </PageHero>

      <div className="mx-auto max-w-[1360px] px-6 py-14 md:px-10 md:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Column: Developer Desk Info */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <p className="text-xs font-semibold text-blue-700">Developer Line</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A]">
                Skip sales scripts—talk straight to code owners.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                Use this form for direct developer questions, technical troubleshooting, or general
                contact. Looking to submit a full project specification with budget and schedule?
                Use the dedicated{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('/start-project')}
                  className="font-semibold text-blue-700 underline underline-offset-4 hover:text-blue-900 cursor-pointer"
                >
                  Start a Project
                </button>{' '}
                page.
              </p>
            </div>

            <div className="border-t border-slate-200 pt-8 space-y-6 text-sm">
              <div>
                <p className="text-xs text-slate-500">Direct Engineering Email</p>
                <p className="mt-1 font-display text-lg font-semibold text-blue-700">
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="hover:text-blue-900 transition-colors break-all"
                  >
                    {CONTACT_EMAIL}
                  </a>
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Timezone Coverage</p>
                <p className="mt-1 text-slate-700">
                  North America · Europe &amp; UK · Middle East · Asia-Pacific
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Contact a Developer Form */}
          <div className="lg:col-span-7">
            <form
              action={FORMSPREE_ENDPOINT}
              method="POST"
              onSubmit={handleSubmit}
              noValidate
              className="overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-emerald-500 to-amber-500" />
              <div className="p-6 md:p-10 space-y-7">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div>
                    <label htmlFor="dev-name" className="block text-xs font-semibold text-[#0F172A]">
                      Full Name *
                    </label>
                    <input
                      id="dev-name"
                      name="name"
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                      }}
                      placeholder="Alex Mercer"
                      aria-invalid={Boolean(errors.name)}
                      className="mt-2 w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                    {errors.name && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-700 font-medium">
                        <AlertCircle size={13} aria-hidden="true" />
                        <span>{errors.name}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="dev-email" className="block text-xs font-semibold text-[#0F172A]">
                      Email Address *
                    </label>
                    <input
                      id="dev-email"
                      name="email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                      }}
                      placeholder="alex@company.com"
                      aria-invalid={Boolean(errors.email)}
                      className="mt-2 w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                    {errors.email && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-700 font-medium">
                        <AlertCircle size={13} aria-hidden="true" />
                        <span>{errors.email}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="dev-phone" className="block text-xs font-semibold text-[#0F172A]">
                    Phone / WhatsApp (Optional)
                  </label>
                  <input
                    id="dev-phone"
                    name="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 555 014 8920"
                    className="mt-2 w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="dev-message" className="block text-xs font-semibold text-[#0F172A]">
                    Message to Developer *
                  </label>
                  <textarea
                    id="dev-message"
                    name="message"
                    rows={4}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errors.message) setErrors((p) => ({ ...p, message: undefined }));
                    }}
                    placeholder="Ask a developer a technical question, share your stack issue, or request a quick call..."
                    aria-invalid={Boolean(errors.message)}
                    className="mt-2 w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                  {errors.message && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-700 font-medium">
                      <AlertCircle size={13} aria-hidden="true" />
                      <span>{errors.message}</span>
                    </p>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
                  <p className="text-xs text-slate-500">
                    Direct developer response · Worldwide coverage.
                  </p>
                  <LiquidButton
                    type="submit"
                    variant="solid"
                    disabled={isSubmitting}
                    showArrow={!isSubmitting}
                    className={isSubmitting ? 'opacity-80 cursor-wait' : ''}
                  >
                    {isSubmitting ? (
                      <span className="inline-flex items-center gap-2">
                        <Loader2 size={15} className="animate-spin" aria-hidden="true" />
                        <span>Sending...</span>
                      </span>
                    ) : (
                      'Message Developer'
                    )}
                  </LiquidButton>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Confirmation & Error Popup Modal */}
      <SubmissionModal modal={modal} onClose={() => setModal(null)} />
    </div>
  );
};
