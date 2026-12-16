import { profile } from "@/data/profile";
import { contactBudgets, contactLimits, contactReasons } from "@/lib/contact";
import { createRateLimiter, readJsonRequest } from "@/lib/requests";

const retryAfter = createRateLimiter(5);
const emailAddress = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i;
const submissionId = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const deliveryError = "Could not send your message. Please try again.";

function parseContact(body: unknown) {
  if (typeof body !== "object" || body === null) return null;
  const fields = body as Record<string, unknown>;
  const name = typeof fields.name === "string" ? fields.name.trim() : "";
  const email = typeof fields.email === "string" ? fields.email.trim() : "";
  const message = typeof fields.message === "string" ? fields.message.trim() : "";
  const subject = typeof fields.subject === "string" ? fields.subject.trim() : "";
  const reason = typeof fields.reason === "string" ? fields.reason : "";
  const budget = typeof fields.budget === "string" ? fields.budget : "";

  if (!name || name.length > contactLimits.name || /[\r\n]/.test(name)) return null;
  if (email.length > contactLimits.email || !emailAddress.test(email)) return null;
  if (!message || message.length > contactLimits.message) return null;
  if (subject.length > contactLimits.subject || /[\r\n]/.test(subject)) return null;
  if ((reason && !contactReasons.includes(reason)) || !contactBudgets.includes(budget)) return null;

  return { name, email, message, subject, reason: reason || "General inquiry", budget };
}

export async function POST(request: Request) {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type") ?? "")) {
    return Response.json({ error: "Expected a JSON request." }, { status: 415 });
  }

  const result = await readJsonRequest(request, 32 * 1024);
  if (result === 413) return Response.json({ error: "Your message is too long." }, { status: 413 });
  const contact = result === 400 ? null : parseContact(result.body);
  const id = request.headers.get("idempotency-key") ?? "";
  if (!contact || !submissionId.test(id)) {
    return Response.json({ error: "Check your contact details and message, then try again." }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.CONTACT_FROM_EMAIL?.trim();
  if (!apiKey || !from) {
    return Response.json({ error: "The contact form is temporarily unavailable. Please try again later." }, { status: 503 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const wait = retryAfter(ip);
  if (wait) {
    return Response.json({ error: "Too many messages. Please wait a minute and try again." }, {
      status: 429,
      headers: { "Retry-After": String(wait) },
    });
  }

  const { name, email, reason, budget, message, subject } = contact;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `portfolio-contact/${id}`,
      },
      body: JSON.stringify({
        from,
        to: [profile.email],
        reply_to: email,
        subject: subject || `New project: ${reason}`,
        text: [`Name: ${name}`, `Email: ${email}`, `Reason: ${reason}`, `Budget: ${budget}`, "", message].join("\n"),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (response.ok) return new Response(null, { status: 204 });
    console.error("[contact] email provider rejected the request", response.status);
  } catch {
    console.error("[contact] email provider request failed");
  }
  return Response.json({ error: deliveryError }, { status: 502 });
}
