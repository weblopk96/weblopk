import React, { useState, useEffect } from 'react';
import { Check, AlertCircle, Loader2 } from 'lucide-react';
import { DISCIPLINE_COLORS, DisciplineId, SERVICES } from '../data/agencyData';
import { LiquidButton } from '../components/LiquidButton';

const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xoewqvro';

interface ContactPageProps {
  preselectedDiscipline?: DisciplineId;
}

const BUDGET_RANGES = [
  'Under $5k',
  '$5k – $15k',
  '$15k – $40k',
  '$40k+',
];

const TIMELINES = [
  'Urgent (2–4 wks)',
  'Standard (1–2 mos)',
  'Quarterly (3+ mos)',
];

interface FormErrors {
  name?: string;
  email?: string;
  summary?: string;
  disciplines?: string;
}

export const ContactPage: React.FC<ContactPageProps> = ({ preselectedDiscipline }) => {
  const [selectedDisciplines, setSelectedDisciplines] = useState<DisciplineId[]>(
    preselectedDiscipline ? [preselectedDiscipline] : ['websites']
  );
  const [budget, setBudget] = useState<string>('$15k – $40k');
  const [timeline, setTimeline] = useState<string>('Standard (1–2 mos)');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [companyRegion, setCompanyRegion] = useState('');
  const [summary, setSummary] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (preselectedDiscipline) {
      setSelectedDisciplines((prev) =>
        prev.includes(preselectedDiscipline) ? prev : [...prev, preselectedDiscipline]
      );
    }
  }, [preselectedDiscipline]);

  const toggleDiscipline = (id: DisciplineId) => {
    setSelectedDisciplines((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    if (errors.disciplines) {
      setErrors((prev) => ({ ...prev, disciplines: undefined }));
    }
  };

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    if (selectedDisciplines.length === 0) {
      nextErrors.disciplines = 'Select at least one engineering discipline.';
    }
    if (name.trim().length < 2) {
      nextErrors.name = 'Enter your full name.';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (summary.trim().length < 15) {
      nextErrors.summary = 'Provide at least 15 characters describing what you want to build.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const selectedLabels = SERVICES.filter((s) => selectedDisciplines.includes(s.id)).map(
    (s) => s.shortTitle
  );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validate() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          _subject: `weblopk Brief: ${name.trim()} (${selectedLabels.join(', ')})`,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || 'Not provided',
          companyRegion: companyRegion.trim() || 'Not provided',
          disciplines: selectedLabels.join(', '),
          budget,
          timeline,
          message: summary.trim(),
        }),
      });

      if (response.ok) {
        setSubmitted(true);
      } else {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
          errors?: Array<{ message?: string }>;
        } | null;
        const message =
          data?.errors?.map((item) => item.message).filter(Boolean).join(', ') ||
          data?.error ||
          'Unable to send your brief right now. Please try again.';
        setSubmitError(message);
      }
    } catch {
      setSubmitError('Network error while sending your brief. Check your connection and retry.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1360px] px-6 py-14 md:px-10 md:py-20">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        {/* Left Column: Direct Global Desk Info */}
        <div className="lg:col-span-5 space-y-8">
          <div>
            <p className="text-xs font-semibold text-blue-700">Project Desk · Worldwide</p>
            <h1 className="mt-3 font-display text-[clamp(2.25rem,4vw,3.4rem)] font-bold leading-[1.08] tracking-tight text-[#0F172A]">
              Start a conversation with our engineers.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-slate-600">
              Share your goals across websites, Android apps, Python automation, Technical SEO, or
              Godot games. Every inquiry dispatches immediately to our team for fast review.
            </p>
          </div>

          <div className="border-t border-slate-200 pt-8 space-y-6 text-sm">
            <div>
              <p className="text-xs text-slate-500">Direct Engineering Inbox</p>
              <p className="mt-1 font-display text-lg font-semibold text-blue-700">
                hello@weblopk.com
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Coverage Windows</p>
              <p className="mt-1 text-slate-700">
                North America · Europe &amp; UK · Middle East · Asia-Pacific
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Typical Engagement Model</p>
              <p className="mt-1 text-slate-700">
                Fixed-scope sprint delivery or dedicated cross-functional pod.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Project Brief Form */}
        <div className="lg:col-span-7">
          {submitted ? (
            <div className="overflow-hidden rounded-xl border border-emerald-300 bg-white">
              <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-blue-600" />
              <div className="p-8 md:p-10 space-y-6">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 text-white">
                  <Check size={20} />
                </div>
                <div>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F172A]">
                    Project brief sent for {name}.
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Your inquiry has been dispatched. A senior lead matching your timezone will
                    follow up at <span className="font-semibold text-[#0F172A]">{email}</span>
                    {phone.trim() ? ` or ${phone.trim()}` : ''}.
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-5 space-y-3 text-xs">
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">Disciplines</span>
                    <span className="font-semibold text-blue-700 text-right">
                      {selectedLabels.join(' · ')}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">Target Budget</span>
                    <span className="font-semibold text-[#0F172A] tabular-nums">{budget}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">Timeline</span>
                    <span className="font-semibold text-[#0F172A]">{timeline}</span>
                  </div>
                  {companyRegion.trim() && (
                    <div className="flex justify-between gap-4">
                      <span className="text-slate-500">Company / Region</span>
                      <span className="font-semibold text-[#0F172A]">{companyRegion}</span>
                    </div>
                  )}
                </div>

                <div className="pt-2">
                  <LiquidButton
                    variant="dark"
                    showArrow={false}
                    onClick={() => {
                      setSubmitted(false);
                      setSummary('');
                      setSubmitError(null);
                    }}
                  >
                    Submit Another Brief
                  </LiquidButton>
                </div>
              </div>
            </div>
          ) : (
            <form
              action={FORMSPREE_ENDPOINT}
              method="POST"
              onSubmit={handleSubmit}
              noValidate
              className="overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-emerald-500 via-amber-500 to-rose-500" />
              <div className="p-6 md:p-10 space-y-8">
                {/* Discipline Multi-Select */}
                <div>
                  <label className="block text-sm font-semibold text-[#0F172A]">
                    01. What are we building?
                  </label>
                  <p className="mt-1 text-xs text-slate-500">Select one or more practices.</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {SERVICES.map((service) => {
                      const active = selectedDisciplines.includes(service.id);
                      const palette = DISCIPLINE_COLORS[service.id];
                      return (
                        <button
                          key={service.id}
                          type="button"
                          onClick={() => toggleDiscipline(service.id)}
                          className={`px-4 py-2.5 min-h-[40px] rounded-full border text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer ${
                            active
                              ? palette.activeBgClass
                              : `bg-[#F8FAFC] text-slate-700 border-slate-200 ${palette.hoverBorderClass}`
                          }`}
                        >
                          {service.shortTitle}
                        </button>
                      );
                    })}
                  </div>
                  {errors.disciplines && (
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-rose-700 font-medium">
                      <AlertCircle size={14} aria-hidden="true" />
                      <span>{errors.disciplines}</span>
                    </p>
                  )}
                </div>

                {/* Budget & Timeline */}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 border-t border-slate-100 pt-6">
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A]">
                      Estimated Budget
                    </label>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {BUDGET_RANGES.map((range) => (
                        <button
                          key={range}
                          type="button"
                          onClick={() => setBudget(range)}
                          className={`px-3 py-2.5 rounded-lg text-xs font-semibold tabular-nums transition-colors cursor-pointer border ${
                            budget === range
                              ? 'border-blue-600 bg-blue-600 text-white'
                              : 'border-slate-200 bg-[#F8FAFC] text-slate-700 hover:border-blue-600'
                          }`}
                        >
                          {range}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A]">
                      Target Schedule
                    </label>
                    <div className="mt-3 flex flex-col gap-2">
                      {TIMELINES.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setTimeline(item)}
                          className={`px-3 py-2 rounded-lg text-xs font-semibold text-left transition-colors cursor-pointer border ${
                            timeline === item
                              ? 'border-violet-600 bg-violet-600 text-white'
                              : 'border-slate-200 bg-[#F8FAFC] text-slate-700 hover:border-violet-600'
                          }`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Contact Fields */}
                <div className="border-t border-slate-100 pt-6 space-y-5">
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="block text-xs font-semibold text-[#0F172A]">
                        Full Name *
                      </label>
                      <input
                        id="contact-name"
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
                      <label htmlFor="contact-email" className="block text-xs font-semibold text-[#0F172A]">
                        Work Email *
                      </label>
                      <input
                        id="contact-email"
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

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div>
                      <label htmlFor="contact-phone" className="block text-xs font-semibold text-[#0F172A]">
                        Phone / WhatsApp (Optional)
                      </label>
                      <input
                        id="contact-phone"
                        name="phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+1 555 014 8920"
                        className="mt-2 w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="contact-region" className="block text-xs font-semibold text-[#0F172A]">
                        Company &amp; Country / Timezone
                      </label>
                      <input
                        id="contact-region"
                        name="companyRegion"
                        type="text"
                        value={companyRegion}
                        onChange={(e) => setCompanyRegion(e.target.value)}
                        placeholder="Meridian Logistics · Rotterdam (CET)"
                        className="mt-2 w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-summary" className="block text-xs font-semibold text-[#0F172A]">
                      Project Summary *
                    </label>
                    <textarea
                      id="contact-summary"
                      name="message"
                      rows={4}
                      value={summary}
                      onChange={(e) => {
                        setSummary(e.target.value);
                        if (errors.summary) setErrors((p) => ({ ...p, summary: undefined }));
                      }}
                      placeholder="Outline your website, Android app, Python automation workflow, SEO targets, or Godot game concept..."
                      aria-invalid={Boolean(errors.summary)}
                      className="mt-2 w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                    {errors.summary && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-700 font-medium">
                        <AlertCircle size={13} aria-hidden="true" />
                        <span>{errors.summary}</span>
                      </p>
                    )}
                  </div>
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
                  >
                    <AlertCircle size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
                  <p className="text-xs text-slate-500">
                    Direct engineering review · NDA available upon request.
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
                      'Send Project Brief'
                    )}
                  </LiquidButton>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
