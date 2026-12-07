const RECIPIENT = "info@inforag.com";
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_FILE_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const allowedOrigins = (Deno.env.get("CAREERS_ALLOWED_ORIGINS") || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

function responseHeaders(origin: string) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json",
    Vary: "Origin",
  };
}

function jsonResponse(origin: string, status: number, body: Record<string, string>) {
  return new Response(JSON.stringify(body), { status, headers: responseHeaders(origin) });
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

function isOptionalWebUrl(value: string) {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

Deno.serve(async (request) => {
  const origin = request.headers.get("origin") || "";
  if (!origin || !allowedOrigins.includes(origin)) {
    return new Response("Origin is not allowed.", { status: 403 });
  }
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: responseHeaders(origin) });
  }
  if (request.method !== "POST") {
    return jsonResponse(origin, 405, { error: "Method not allowed." });
  }

  const apiKey = Deno.env.get("RESEND_API_KEY");
  const from = Deno.env.get("CAREERS_FROM_EMAIL");
  if (!apiKey || !from) {
    console.error("Missing RESEND_API_KEY or CAREERS_FROM_EMAIL secret.");
    return jsonResponse(origin, 500, { error: "Career application email is not configured." });
  }

  let parsedBody: unknown;
  try {
    parsedBody = await request.json();
  } catch {
    return jsonResponse(origin, 400, { error: "Invalid application data." });
  }
  if (!parsedBody || typeof parsedBody !== "object" || Array.isArray(parsedBody)) {
    return jsonResponse(origin, 400, { error: "Invalid application data." });
  }
  const body = parsedBody as Record<string, unknown>;

  const requiredFields = ["name", "email", "phone", "city", "address", "department", "experience", "role"];
  const applicant = Object.fromEntries(
    requiredFields.map((field) => [field, typeof body[field] === "string" ? body[field].trim() : ""]),
  );

  if (typeof body.companyWebsite === "string" && body.companyWebsite.trim()) {
    return jsonResponse(origin, 400, { error: "Invalid application submission." });
  }
  if (requiredFields.some((field) => !applicant[field])) {
    return jsonResponse(origin, 400, { error: "Please complete all required application fields." });
  }
  if (
    applicant.name.length > 160 ||
    applicant.email.length > 254 ||
    applicant.phone.length > 60 ||
    applicant.city.length > 120 ||
    applicant.address.length > 1000 ||
    applicant.department.length > 160 ||
    applicant.experience.length > 100 ||
    applicant.role.length > 160
  ) {
    return jsonResponse(origin, 400, { error: "One or more application fields are too long." });
  }
  if (!isValidEmail(applicant.email)) {
    return jsonResponse(origin, 400, { error: "Enter a valid email address." });
  }

  const linkedinUrl = typeof body.linkedinUrl === "string" ? body.linkedinUrl.trim() : "";
  const portfolioUrl = typeof body.portfolioUrl === "string" ? body.portfolioUrl.trim() : "";
  if (
    linkedinUrl.length > 500 ||
    portfolioUrl.length > 500 ||
    !isOptionalWebUrl(linkedinUrl) ||
    !isOptionalWebUrl(portfolioUrl)
  ) {
    return jsonResponse(origin, 400, { error: "Enter valid LinkedIn and portfolio URLs." });
  }

  const resume = body.resume as Record<string, unknown> | undefined;
  if (
    !resume ||
    typeof resume !== "object" ||
    Array.isArray(resume) ||
    typeof resume.filename !== "string" ||
    typeof resume.contentType !== "string" ||
    typeof resume.contentBase64 !== "string" ||
    !ALLOWED_FILE_TYPES.has(resume.contentType)
  ) {
    return jsonResponse(origin, 400, { error: "Attach a PDF, DOC, or DOCX resume." });
  }
  if (resume.contentBase64.length > Math.ceil(MAX_FILE_BYTES / 3) * 4) {
    return jsonResponse(origin, 400, { error: "Your resume must be 5 MB or smaller." });
  }

  const safeFilename = resume.filename.replace(/[\\/\r\n"]/g, "_").slice(0, 180);
  let decodedFile: string;
  try {
    decodedFile = atob(resume.contentBase64);
  } catch {
    return jsonResponse(origin, 400, { error: "The attached resume could not be read." });
  }
  if (!safeFilename || decodedFile.length === 0 || decodedFile.length > MAX_FILE_BYTES) {
    return jsonResponse(origin, 400, { error: "The resume must be between 1 byte and 5 MB." });
  }

  const details = [
    ["Name", applicant.name],
    ["Email", applicant.email],
    ["Contact number", applicant.phone],
    ["LinkedIn", linkedinUrl || "Not provided"],
    ["Portfolio", portfolioUrl || "Not provided"],
    ["City", applicant.city],
    ["Address", applicant.address],
    ["Department", applicant.department],
    ["Experience", applicant.experience],
    ["Role", applicant.role],
  ].map(([label, value]) => `${label}: ${value}`).join("\n");
  const subjectRole = applicant.role.replace(/[\r\n]/g, " ").slice(0, 160);
  const subjectName = applicant.name.replace(/[\r\n]/g, " ").slice(0, 160);

  let resendResponse: Response;
  try {
    resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [RECIPIENT],
        reply_to: applicant.email,
        subject: `[Career application] ${subjectRole} - ${subjectName}`,
        text: `New career application\n\n${details}\n\nResume attached: ${safeFilename}`,
        attachments: [{ filename: safeFilename, content: resume.contentBase64 }],
      }),
    });
  } catch (error) {
    console.error("Unable to reach Resend:", error);
    return jsonResponse(origin, 502, { error: "Unable to deliver your application right now. Please try again later." });
  }

  if (!resendResponse.ok) {
    console.error("Resend rejected career application:", resendResponse.status, await resendResponse.text());
    return jsonResponse(origin, 502, { error: "Unable to deliver your application right now. Please try again later." });
  }

  return jsonResponse(origin, 200, { message: "Application sent." });
});
