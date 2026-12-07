import React, { useState, useEffect } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import {
  DISCIPLINE_COLORS,
  DisciplineId,
  FORMSPREE_ENDPOINT,
  PAGE_HERO_IMAGES,
  PageRoute,
  SERVICES,
} from '../data/agencyData';
import { PageHero } from '../components/PageHero';
import { LiquidButton } from '../components/LiquidButton';
import { FluidLink } from '../components/FluidLink';
import { SubmissionModal, SubmissionModalState } from '../components/SubmissionModal';

interface StartProjectPageProps {
  preselectedDiscipline?: DisciplineId;
  onNavigate: (route: PageRoute) => void;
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
  disciplines?: string;
  projectTitle?: string;
  name?: string;
  email?: string;
  phone?: string;
  summary?: string;
}

export const StartProjectPage: React.FC<StartProjectPageProps> = ({
  preselectedDiscipline,
  onNavigate,
}) => {
  const [selectedDisciplines, setSelectedDisciplines] = useState<DisciplineId[]>(
    preselectedDiscipline ? [preselectedDiscipline] : ['websites']
  );
  const [budget, setBudget] = useState<string>('$15k – $40k');
  const [timeline, setTimeline] = useState<string>('Standard (1–2 mos)');
  const [projectTitle, setProjectTitle] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [companyRegion, setCompanyRegion] = useState('');
  const [summary, setSummary] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modal, setModal] = useState<SubmissionModalState | null>(null);

  const hero = PAGE_HERO_IMAGES['/start-project'];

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

  const selectedLabels = SERVICES.filter((s) => selectedDisciplines.includes(s.id)).map(
    (s) => s.shortTitle
  );

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (selectedDisciplines.length === 0) {
      nextErrors.disciplines = 'Select at least one engineering discipline.';
    }
    if (projectTitle.trim().length < 3) {
      nextErrors.projectTitle = 'Provide a short project name or title.';
    }
    if (name.trim().length < 2) {
      nextErrors.name = 'Enter your full name.';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      nextErrors.email = 'Enter a valid work email address.';
    }
    const phoneDigits = phone.replace(/[^\d]/g, '');
    if (phoneDigits.length < 7) {
      nextErrors.phone = 'Enter a valid phone or WhatsApp number (at least 7 digits).';
    }
    if (summary.trim().length < 15) {
      nextErrors.summary = 'Provide at least 15 characters describing your project requirements.';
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
        title: 'Project brief needs attention',
        message: 'Please resolve the following fields before submitting your project:',
        details: errorMessages.map((msg, idx) => ({
          label: `Issue ${idx + 1}`,
          value: msg,
        })),
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const lastProjectSubmit = localStorage.getItem('weblopk_last_project_submit');
      const now = Date.now();
      if (lastProjectSubmit) {
        const elapsedSeconds = Math.floor((now - Number(lastProjectSubmit)) / 1000);
        if (elapsedSeconds < 60) {
          const remaining = 60 - elapsedSeconds;
          setIsSubmitting(false);
          setModal({
            open: true,
            type: 'error',
            title: 'Rate Limit Notice',
            message: `Anti-spam protection active: You can only submit 1 project brief per minute. Please wait ${remaining} seconds before submitting again.`,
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
          formType: 'Start a Project',
          _subject: `weblopk New Project: ${projectTitle.trim()} — ${name.trim()}`,
          projectTitle: projectTitle.trim(),
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          companyRegion: companyRegion.trim() || 'Not provided',
          disciplines: selectedLabels.join(', '),
          budget,
          timeline,
          message: summary.trim(),
        }),
      });

      if (response.ok) {
        localStorage.setItem('weblopk_last_project_submit', String(Date.now()));
        const submittedProject = projectTitle.trim();
        const submittedName = name.trim();
        const submittedEmail = email.trim();
        const submittedPhone = phone.trim();
        const submittedBudget = budget;
        const submittedTimeline = timeline;
        const submittedDisciplines = selectedLabels.join(' · ');

        setProjectTitle('');
        setName('');
        setEmail('');
        setPhone('');
        setCompanyRegion('');
        setSummary('');
        setErrors({});

        setModal({
          open: true,
          type: 'success',
          title: 'Project brief submitted',
          message: `Thank you, ${submittedName}. Your project brief has been received and queued for technical review.`,
          details: [
            { label: 'Project', value: submittedProject },
            { label: 'Disciplines', value: submittedDisciplines },
            { label: 'Budget', value: submittedBudget },
            { label: 'Schedule', value: submittedTimeline },
            { label: 'Reply Email', value: submittedEmail },
            { label: 'Phone / WhatsApp', value: submittedPhone },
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
          'Unable to submit your project brief right now. Please try again.';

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
          'Unable to reach the submission server. Check your internet connection and try again.',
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
        kicker="Project Intake · Global Architecture Desk"
        kickerClassName="text-sky-300"
        title="Start a new software project with weblopk."
        subtitle="Specify your disciplines, target schedule, and technical goals. Our senior architects respond within one business day with a sprint roadmap and engineering estimate."
      >
        <FluidLink
          darkSurface
          href="/contact"
          onClick={() => onNavigate('/contact')}
          className="text-sm font-medium"
        >
          Just Have a Quick Question? Contact a Developer
        </FluidLink>
      </PageHero>

      <div className="mx-auto max-w-[1360px] px-6 py-14 md:px-10 md:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Column: Scoping Guide */}
          <div className="lg:col-span-4 space-y-8">
            <div>
              <p className="text-xs font-semibold text-violet-700">How Scoping Works</p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0F172A] md:text-3xl">
                Built to move fast from brief to sprint one.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                Select every engineering discipline your product requires—from custom web portals
                and Android apps to Python automation pipelines, Technical SEO, or Godot games.
              </p>
            </div>

            <div className="space-y-4 border-t border-slate-200 pt-6 text-sm">
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="font-mono text-xs font-semibold text-blue-700">01.</p>
                <p className="mt-1 font-display font-bold text-[#0F172A]">Architecture Review</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  We evaluate dependencies, hosting targets, and timeline risks within 24 hours.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="font-mono text-xs font-semibold text-emerald-700">02.</p>
                <p className="mt-1 font-display font-bold text-[#0F172A]">Sprint Roadmap</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  You receive a milestone breakdown, stack plan, and fixed or retainer pricing.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Full Start a Project Form */}
          <div className="lg:col-span-8">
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
                    01. Select Project Disciplines *
                  </label>
                  <p className="mt-1 text-xs text-slate-500">Choose one or more practices.</p>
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
                      02. Estimated Budget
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
                      03. Target Schedule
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

                {/* Project & Contact Details */}
                <div className="border-t border-slate-100 pt-6 space-y-5">
                  <div>
                    <label htmlFor="project-title" className="block text-xs font-semibold text-[#0F172A]">
                      Project Title *
                    </label>
                    <input
                      id="project-title"
                      name="projectTitle"
                      type="text"
                      value={projectTitle}
                      onChange={(e) => {
                        setProjectTitle(e.target.value);
                        if (errors.projectTitle)
                          setErrors((p) => ({ ...p, projectTitle: undefined }));
                      }}
                      placeholder="e.g., B2B Web Portal, Fleet Android App, or Godot 2D Title"
                      aria-invalid={Boolean(errors.projectTitle)}
                      className="mt-2 w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                    {errors.projectTitle && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-700 font-medium">
                        <AlertCircle size={13} aria-hidden="true" />
                        <span>{errors.projectTitle}</span>
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div>
                      <label htmlFor="proj-name" className="block text-xs font-semibold text-[#0F172A]">
                        Full Name *
                      </label>
                      <input
                        id="proj-name"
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
                      <label htmlFor="proj-email" className="block text-xs font-semibold text-[#0F172A]">
                        Work Email *
                      </label>
                      <input
                        id="proj-email"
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
                      <label htmlFor="proj-phone" className="block text-xs font-semibold text-[#0F172A]">
                        Phone / WhatsApp Number *
                      </label>
                      <input
                        id="proj-phone"
                        name="phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
                        }}
                        placeholder="+1 555 014 8920"
                        aria-invalid={Boolean(errors.phone)}
                        className="mt-2 w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                      />
                      {errors.phone && (
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-700 font-medium">
                          <AlertCircle size={13} aria-hidden="true" />
                          <span>{errors.phone}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="proj-region" className="block text-xs font-semibold text-[#0F172A]">
                        Company &amp; Country / Timezone
                      </label>
                      <input
                        id="proj-region"
                        name="companyRegion"
                        type="text"
                        value={companyRegion}
                        onChange={(e) => setCompanyRegion(e.target.value)}
                        placeholder="Company Name · London (GMT)"
                        className="mt-2 w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="proj-summary" className="block text-xs font-semibold text-[#0F172A]">
                      Project Requirements &amp; Goals *
                    </label>
                    <textarea
                      id="proj-summary"
                      name="message"
                      rows={5}
                      value={summary}
                      onChange={(e) => {
                        setSummary(e.target.value);
                        if (errors.summary) setErrors((p) => ({ ...p, summary: undefined }));
                      }}
                      placeholder="Describe features, target platforms, integrations, SEO objectives, or game mechanics..."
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
                        <span>Submitting Project...</span>
                      </span>
                    ) : (
                      'Submit Project Brief'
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
