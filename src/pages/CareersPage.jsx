import { useState } from "react";
import { ArrowUpRight, CheckCircle2, Loader2, UploadCloud } from "lucide-react";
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
const fieldClass =
  "mt-2 w-full rounded-xl border border-black/15 bg-white px-4 py-3 text-ink outline-none transition focus:border-accent";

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
      setError("Upload your resume as a PDF, DOC, or DOCX file.");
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
    { name: "name", label: "Full name", type: "text", required: true, autoComplete: "name" },
    { name: "email", label: "Email address", type: "email", required: true, autoComplete: "email" },
    { name: "phone", label: "Contact number", type: "tel", required: true, autoComplete: "tel" },
    { name: "linkedinUrl", label: "LinkedIn profile URL", type: "url", required: false, placeholder: "https://linkedin.com/in/…" },
    { name: "portfolioUrl", label: "Portfolio URL", type: "url", required: false, placeholder: "https://…" },
    { name: "city", label: "City", type: "text", required: true, autoComplete: "address-level2" },
    { name: "department", label: "Department", type: "text", required: true, placeholder: "e.g. Engineering, Marketing, Design" },
    { name: "experience", label: "Experience", type: "text", required: true, placeholder: "e.g. 3 years" },
    { name: "role", label: "Role applying for", type: "text", required: true, placeholder: "e.g. Frontend Developer" },
  ];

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

      <section className="bg-mist py-20 sm:py-28">
        <div className="mx-auto grid max-w-[1200px] gap-10 px-5 sm:px-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Work at Inforag</p>
            <h2 className="mt-3 text-4xl font-medium leading-tight tracking-tighter sm:text-5xl">Bring your ideas. Grow with the team.</h2>
            <p className="mt-5 leading-relaxed text-ink/65">
              Share your details and attach a resume. Your application will be sent to our team at{" "}
              <a className="font-semibold text-ink underline decoration-accent underline-offset-4" href={`mailto:${COMPANY.email}`}>
                {COMPANY.email}
              </a>.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-ink/55">
              PDF, DOC, or DOCX resumes up to 5 MB are accepted. LinkedIn and portfolio links are optional.
            </p>
          </div>

          <div className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-9">
            {status === "sent" ? (
              <div className="py-12 text-center" role="status">
                <CheckCircle2 size={44} className="mx-auto text-accent" aria-hidden="true" />
                <h3 className="mt-5 text-3xl font-medium tracking-tight">Application sent</h3>
                <p className="mt-3 text-ink/60">Thanks for your interest. Your application has been sent to our team.</p>
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="mt-7 rounded-full border border-black/15 px-5 py-3 text-sm font-bold transition hover:border-accent hover:text-accentDark"
                >
                  Submit another application
                </button>
              </div>
            ) : (
              <form onSubmit={submitApplication} className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  {fields.map((field) => (
                    <label key={field.name} className="block text-sm font-semibold">
                      {field.label}{field.required && <span className="text-accent"> *</span>}
                      <input
                        name={field.name}
                        type={field.type}
                        required={field.required}
                        autoComplete={field.autoComplete}
                        placeholder={field.placeholder}
                        value={application[field.name]}
                        onChange={updateField}
                        maxLength={field.type === "url" ? 500 : 160}
                        className={fieldClass}
                      />
                    </label>
                  ))}
                </div>

                <label className="block text-sm font-semibold">
                  Address <span className="text-accent">*</span>
                  <textarea
                    name="address"
                    rows={3}
                    required
                    maxLength={1000}
                    autoComplete="street-address"
                    value={application.address}
                    onChange={updateField}
                    className={`${fieldClass} resize-y`}
                  />
                </label>

                <label className="block text-sm font-semibold">
                  Resume / CV <span className="text-accent">*</span>
                  <span className="mt-2 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-black/20 px-4 py-4 font-normal text-ink/60 transition hover:border-accent">
                    <UploadCloud size={19} className="shrink-0 text-accentDark" aria-hidden="true" />
                    <span className="min-w-0 truncate">{resume ? resume.name : "Choose PDF, DOC, or DOCX (max 5 MB)"}</span>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      required
                      onChange={selectResume}
                      className="sr-only"
                    />
                  </span>
                </label>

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

                {error && <p className="rounded-xl bg-red-50 p-4 text-sm text-red-800" role="alert">{error}</p>}

                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-accent px-8 py-3.5 text-xs font-bold uppercase tracking-wider text-ink transition hover:bg-ink hover:text-white disabled:cursor-wait disabled:opacity-60 sm:w-auto"
                >
                  {status === "sending" ? (
                    <><Loader2 size={16} className="animate-spin" /> Sending application…</>
                  ) : (
                    <>Send application <ArrowUpRight size={15} strokeWidth={2.5} aria-hidden="true" /></>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
