import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, CheckCircle2, Loader2, UploadCloud, Mail, Phone, MapPin } from "lucide-react";
import { PageHero, PageTransition } from "../components/PageShell.jsx";
import { COMPANY } from "../data.js";
import { isSupabaseConfigured, supabase } from "../lib/supabase.js";

const EMPTY_APPLICATION = {
  name: "",
  email: "",
  phone: "",
  linkedinUrl: "",
  portfolioUrl: "",
  city: "",
  address: "",
  department: "",
  experience: "",
  role: "",
  companyWebsite: "",
};

const MAX_RESUME_SIZE = 5 * 1024 * 1024;
const ALLOWED_RESUME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const EASE = [0.22, 1, 0.36, 1];

async function fileToBase64(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = "";
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary);
}

export default function CareersPage() {
  const [application, setApplication] = useState(EMPTY_APPLICATION);
  const [resume, setResume] = useState(null);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  function updateField(event) {
    const { name, value } = event.target;
    setApplication((current) => ({ ...current, [name]: value }));
  }

  function selectResume(event) {
    const file = event.target.files?.[0] || null;
    setError("");

    if (file && !ALLOWED_RESUME_TYPES.has(file.type)) {
      setResume(null);
      event.target.value = "";
      setError("Please upload your resume as a PDF, DOC, or DOCX file.");
      return;
    }
    if (file && file.size > MAX_RESUME_SIZE) {
      setResume(null);
      event.target.value = "";
      setError("Your resume must be 5 MB or smaller.");
      return;
    }
    setResume(file);
  }

  async function submitApplication(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setError("");

    if (!application.name.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(application.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!application.phone.trim() || !application.city.trim() || !application.department.trim() || !application.experience.trim() || !application.role.trim() || !application.address.trim()) {
      setError("Please fill in all required fields marked with *.");
      return;
    }
    if (!isSupabaseConfigured || !supabase) {
      setError("Career applications are not configured yet. Please email your resume to the address shown on our Contact page.");
      return;
    }
    if (!resume) {
      setError("Please attach your resume before submitting.");
      return;
    }

    setStatus("sending");
    try {
      const { error: submitError } = await supabase.functions.invoke("career-application", {
        body: {
          ...application,
          resume: {
            filename: resume.name,
            contentType: resume.type,
            contentBase64: await fileToBase64(resume),
          },
        },
      });

      if (submitError) throw submitError;

      setApplication(EMPTY_APPLICATION);
      setResume(null);
      formElement.reset();
      setStatus("sent");
    } catch (cause) {
      setError(cause.message || "We couldn't send your application. Please try again or email us directly.");
      setStatus("idle");
    }
  }

  const fields = [
    { name: "name", label: "Full name", type: "text", required: true, autoComplete: "name", placeholder: "John Doe" },
    { name: "email", label: "Email address", type: "email", required: true, autoComplete: "email", placeholder: "john@company.com" },
    { name: "phone", label: "Contact number", type: "tel", required: true, autoComplete: "tel", placeholder: "+91 99999 99999" },
    { name: "linkedinUrl", label: "LinkedIn profile URL", type: "url", required: false, autoComplete: "url", placeholder: "https://linkedin.com/in/…" },
    { name: "portfolioUrl", label: "Portfolio URL", type: "url", required: false, autoComplete: "url", placeholder: "https://…" },
    { name: "city", label: "City", type: "text", required: true, autoComplete: "address-level2", placeholder: "Indore" },
    { name: "department", label: "Department", type: "text", required: true, autoComplete: "organization", placeholder: "e.g. Engineering, Marketing, Design" },
    { name: "experience", label: "Experience", type: "text", required: true, autoComplete: "organization", placeholder: "e.g. 3 years" },
    { name: "role", label: "Role applying for", type: "text", required: true, autoComplete: "job-title", placeholder: "e.g. Frontend Developer" },
  ];

  const inputCls =
    "w-full min-w-0 border-0 border-b border-white/20 bg-transparent px-0 py-2.5 text-base text-white placeholder:text-sm placeholder-white/35 transition-colors focus:border-accent focus:outline-none focus:ring-0 sm:text-sm";

  return (
    <PageTransition>
      <PageHero
        label="Careers"
        title="Do meaningful"
        accent="work with us."
        subtitle="Tell us about yourself and the role you’re interested in. Our team will be in touch if there’s a good match."
        image="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=85"
        imageLabel="Join the Inforag Team"
      />

      <section className="overflow-x-clip bg-paper pb-16 pt-16 sm:pb-24 sm:pt-24">
        <div className="mx-auto grid max-w-[1400px] items-start gap-10 px-5 sm:gap-14 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          {/* Left: info */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: "some" }}
            transition={{ duration: 0.6, ease: EASE }}
            className="min-w-0"
          >
            <div className="mb-3 flex items-center gap-2.5">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent/15 text-accentDark">
                <UploadCloud size={17} strokeWidth={1.8} />
              </span>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-accentDark">Work at Inforag</p>
            </div>
            <h2 className="mt-3 text-[clamp(2rem,4.5vw,3.5rem)] font-medium leading-[1.08] tracking-tighter text-ink">
              Bring your ideas. Grow with the team.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-600 sm:mt-5 sm:text-base">
              Share your details and attach a resume. Your application will be sent directly to our team at{" "}
              <a
                href={`mailto:${COMPANY.email}`}
                className="font-semibold text-ink underline decoration-accent underline-offset-4 transition-colors hover:text-accentDark"
              >
                {COMPANY.email}
              </a>
              .
            </p>

            <div className="mt-6 grid gap-3 sm:mt-8 sm:grid-cols-2 lg:grid-cols-1">
              {[
                { icon: Mail, label: COMPANY.email, href: `mailto:${COMPANY.email}` },
                { icon: Phone, label: COMPANY.phone, href: COMPANY.phoneHref },
                { icon: MapPin, label: "Indore" },
              ].map(({ icon: Icon, label, href }, i) => {
                const content = (
                  <>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink text-white">
                      <Icon size={16} strokeWidth={1.6} />
                    </span>
                    <span className="min-w-0 truncate text-sm font-medium text-ink">{label}</span>
                  </>
                );
                return (
                  <motion.div
                    key={label}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: "some" }}
                    transition={{ duration: 0.45, delay: 0.08 + i * 0.06, ease: EASE }}
                  >
                    {href ? (
                      <a
                        href={href}
                        className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-mist/60 px-4 py-3 transition-colors hover:border-ink/30 hover:bg-mist"
                      >
                        {content}
                      </a>
                    ) : (
                      <div className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-mist/60 px-4 py-3">
                        {content}
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          {/* Right: form */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: "some" }}
            transition={{ duration: 0.6, delay: 0.08, ease: EASE }}
            className="min-w-0"
          >
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-ink p-5 text-white shadow-2xl sm:p-8 lg:p-10">
              <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-accent/20 blur-3xl" aria-hidden="true" />

              {status === "sent" ? (
                <div className="relative py-12 text-center sm:py-16" role="status">
                  <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-accent/15 text-accent">
                    <CheckCircle2 size={36} />
                  </div>
                  <h3 className="mt-6 text-2xl font-medium tracking-tight sm:text-3xl">Application sent</h3>
                  <p className="mx-auto mt-3 max-w-sm text-sm text-white/70 sm:text-base">
                    Thanks for your interest. Your application has been sent to our team.
                  </p>
                  <button
                    type="button"
                    onClick={() => setStatus("idle")}
                    className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/25 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-white hover:bg-white hover:text-ink sm:mt-8"
                  >
                    Submit another application <ArrowUpRight size={14} strokeWidth={2} />
                  </button>
                </div>
              ) : (
                <form onSubmit={submitApplication} noValidate className="relative space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {fields.map((field) => (
                      <div key={field.name} className="min-w-0">
                        <label
                          htmlFor={`career-${field.name}`}
                          className="mb-1 block text-[11px] font-bold uppercase tracking-widest text-white/55"
                        >
                          {field.label}
                          {field.required && <span className="ml-1 text-accent">*</span>}
                        </label>
                        <input
                          id={`career-${field.name}`}
                          name={field.name}
                          type={field.type}
                          required={field.required}
                          autoComplete={field.autoComplete}
                          placeholder={field.placeholder}
                          value={application[field.name]}
                          onChange={updateField}
                          maxLength={field.type === "url" ? 500 : 160}
                          className={inputCls}
                        />
                      </div>
                    ))}
                  </div>

                  <div>
                    <label
                      htmlFor="career-address"
                      className="mb-1 block text-[11px] font-bold uppercase tracking-widest text-white/55"
                    >
                      Address <span className="ml-1 text-accent">*</span>
                    </label>
                    <textarea
                      id="career-address"
                      name="address"
                      rows={2}
                      required
                      maxLength={1000}
                      autoComplete="street-address"
                      placeholder="Your full address"
                      value={application.address}
                      onChange={updateField}
                      className={`${inputCls} resize-none`}
                    />
                  </div>

                  <div>
                    <span className="mb-2 block text-[11px] font-bold uppercase tracking-widest text-white/55">
                      Resume / CV <span className="ml-1 text-accent">*</span>
                    </span>
                    <label
                      className={`flex min-h-[48px] w-full cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-xs transition-colors sm:text-sm ${
                        resume
                          ? "border-accent bg-accent/10 text-accent"
                          : "border-white/15 bg-white/5 text-white/80 hover:border-white/35 hover:bg-white/10"
                      }`}
                    >
                      <UploadCloud size={18} strokeWidth={1.7} className="shrink-0" />
                      <span className="min-w-0 truncate">
                        {resume ? resume.name : "Choose PDF, DOC, or DOCX (max 5 MB)"}
                      </span>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        required
                        onChange={selectResume}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  <label className="sr-only" aria-hidden="true">
                    Leave this field empty
                    <input
                      name="companyWebsite"
                      tabIndex={-1}
                      autoComplete="off"
                      value={application.companyWebsite}
                      onChange={updateField}
                    />
                  </label>

                  {error && (
                    <p
                      className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
                      role="alert"
                    >
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className={`inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-ink transition-all duration-200 sm:px-8 ${
                      status === "sending"
                        ? "cursor-wait opacity-70"
                        : "hover:bg-white hover:shadow-[0_12px_30px_rgba(218,120,68,0.25)] focus:outline-none focus:ring-2 focus:ring-accent/30 active:scale-[0.99]"
                    }`}
                  >
                    {status === "sending" ? (
                      <>
                        <Loader2 size={18} className="animate-spin" /> Sending application…
                      </>
                    ) : (
                      <>
                        Send application <ArrowUpRight size={16} strokeWidth={2.5} />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      </section>
    </PageTransition>
  );
}
