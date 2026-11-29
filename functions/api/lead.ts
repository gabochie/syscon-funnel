interface LeadEnv {
  BREVO_API_KEY?: string;
  BREVO_LEAD_LIST_ID?: string;
  PUBLIC_SITE_ORIGIN?: string;
}

interface LeadContext {
  request: Request;
  env: LeadEnv;
  waitUntil(promise: Promise<unknown>): void;
}

interface AuditAnswer {
  question: string;
  answer: string;
}

interface LeadMeta {
  source: string;
  score: number | "";
  profile: string;
  leak: string;
  bottleneck: string;
  move: string;
  reportUrl: string;
  answers: AuditAnswer[];
  contactName: string;
  phone: string;
  privateName: string;
  privateSegment: string;
  privateUrgency: string;
  privateNotes: string;
}

const MAX_BODY_BYTES = 24 * 1024;
const ALLOWED_SOURCES = new Set([
  "interactive-audit-basic",
  "interactive-audit-pdf",
  "interactive-audit-full",
  "private-audit-application",
  "5-minute-systems-audit",
]);
const PRIVATE_SEGMENTS = new Set([
  "Business owner / operator",
  "Executive / manager",
  "Private client / household",
  "Advisor / family office",
  "Community / NGO leader",
  "Other",
]);
const PRIVATE_URGENCIES = new Set(["This week", "This month", "Exploring"]);

function json(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function clip(value: unknown, max: number): string {
  return asString(value).slice(0, max);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone: string): boolean {
  return phone.replace(/\D/g, "").length >= 7;
}

function originAllowed(request: Request, env: LeadEnv): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const expected = env.PUBLIC_SITE_ORIGIN || "https://sys.gabochie.com";
  return new Set([
    expected,
    "http://localhost:8788",
    "http://127.0.0.1:8788",
    "http://localhost:8787",
    "http://127.0.0.1:8787",
  ]).has(origin);
}

function cleanAnswers(value: unknown): AuditAnswer[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 8).map((item) => {
    const record = item && typeof item === "object" ? item as Record<string, unknown> : {};
    return {
      question: clip(record.question, 140),
      answer: clip(record.answer, 140),
    };
  }).filter((item) => item.question || item.answer);
}

function auditScore(value: unknown): number | "" {
  const number = Number(value);
  if (!Number.isFinite(number)) return "";
  return Math.max(0, Math.min(100, Math.round(number)));
}

function auditReportUrl(value: unknown, env: LeadEnv): string {
  const candidate = clip(value, 500);
  if (!candidate) return "";
  try {
    const url = new URL(candidate);
    const expected = new URL(env.PUBLIC_SITE_ORIGIN || "https://sys.gabochie.com");
    if (url.origin === expected.origin && url.pathname === "/free-audit") return candidate;
  } catch (_) {
    /* invalid URL — ignore */
  }
  return "";
}

function privateSegment(value: unknown): string {
  const candidate = clip(value, 120);
  return PRIVATE_SEGMENTS.has(candidate) ? candidate : "Other";
}

function privateUrgency(value: unknown): string {
  const candidate = clip(value, 60);
  return PRIVATE_URGENCIES.has(candidate) ? candidate : "Exploring";
}

async function brevoFetch(env: LeadEnv, path: string, init: RequestInit): Promise<Response> {
  const apiKey = env.BREVO_API_KEY;
  if (!apiKey) throw new Error("BREVO_API_KEY is not configured");

  const headers = new Headers(init.headers);
  headers.set("accept", "application/json");
  headers.set("content-type", "application/json");
  headers.set("api-key", apiKey);

  return fetch(`https://api.brevo.com/v3${path}`, {
    ...init,
    headers,
    signal: AbortSignal.timeout(10_000),
  });
}

async function upsertLead(env: LeadEnv, email: string, utm: Record<string, string>, meta: LeadMeta): Promise<void> {
  const isPdf = meta.source === "interactive-audit-pdf";
  const isFull = meta.source === "interactive-audit-full";
  const isPrivate = meta.source === "private-audit-application";
  const hasAudit = isPdf || isFull || isPrivate;
  const attributes: Record<string, string> = {
    LEAD_MAGNET: isPrivate
      ? "Private Systems Audit Application"
      : isFull
        ? "Full Systems Audit + Solutions Playbook"
        : isPdf
          ? "Branded PDF Systems Audit"
          : "2-Minute Systems Audit",
    UTM_SOURCE: utm.utm_source || "",
    UTM_MEDIUM: utm.utm_medium || "",
    UTM_CAMPAIGN: utm.utm_campaign || "",
    UTM_CONTENT: utm.utm_content || "",
    UTM_TERM: utm.utm_term || "",
    LEAD_DATE: new Date().toISOString(),
  };

  if (meta.contactName) attributes.FIRSTNAME = meta.contactName;
  if (meta.phone) {
    attributes.PHONE = meta.phone;
    attributes.PHONE_WHATSAPP = meta.phone;
  }

  if (isPrivate) {
    if (meta.privateName) attributes.FIRSTNAME = meta.privateName;
    attributes.PRIVATE_SEGMENT = meta.privateSegment;
    attributes.PRIVATE_URGENCY = meta.privateUrgency;
    attributes.PRIVATE_NOTES = meta.privateNotes;
    attributes.PRIVATE_STATUS = "New";
    attributes.PRIVATE_APPLICATION_DATE = new Date().toISOString();
  }

  if (hasAudit) {
    attributes.AUDIT_SCORE = meta.score === "" ? "" : String(meta.score);
    attributes.AUDIT_DIMENSION = meta.profile;
    attributes.AUDIT_LEAK = meta.leak;
    attributes.AUDIT_BOTTLENECK = meta.bottleneck;
    attributes.AUDIT_MOVE = meta.move;
    attributes.AUDIT_REPORT_URL = meta.reportUrl;
    attributes.AUDIT_ANSWERS = JSON.stringify(meta.answers).slice(0, 1000);
  }

  const body: Record<string, unknown> = {
    email,
    updateEnabled: true,
    attributes,
  };

  if (env.BREVO_LEAD_LIST_ID) {
    const listId = Number.parseInt(env.BREVO_LEAD_LIST_ID, 10);
    if (Number.isFinite(listId)) body.listIds = [listId];
  }

  const response = await brevoFetch(env, "/contacts", {
    method: "POST",
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const detail = (await response.text()).slice(0, 240);
    throw new Error(`Brevo contact request failed (${response.status}): ${detail}`);
  }
}

async function postEvent(
  env: LeadEnv,
  email: string,
  eventName: string,
  properties: Record<string, string | number>,
): Promise<void> {
  const response = await brevoFetch(env, "/events", {
    method: "POST",
    body: JSON.stringify({
      event_name: eventName,
      identifiers: { ext_id: email, email_id: email },
      event_properties: properties,
      event_date: new Date().toISOString(),
    }),
  });

  if (!response.ok) {
    throw new Error(`Brevo event request failed (${response.status})`);
  }
}

export function onRequest(): Response {
  return json({ error: "method_not_allowed" }, 405);
}

export async function onRequestPost(context: LeadContext): Promise<Response> {
  try {
    const { request, env } = context;

    const contentLength = Number.parseInt(request.headers.get("content-length") || "0", 10) || 0;
    if (contentLength > MAX_BODY_BYTES) return json({ error: "payload_too_large" }, 413);

    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return json({ error: "payload_too_large" }, 413);

    let payload: Record<string, unknown>;
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return json({ error: "invalid_payload" }, 400);
      }
      payload = parsed as Record<string, unknown>;
    } catch (_) {
      return json({ error: "invalid_json" }, 400);
    }

    if (!originAllowed(request, env)) {
      return json({ error: "origin_not_allowed" }, 403);
    }

    // Honeypot: accept silently so bots cannot learn they were caught.
    if (asString(payload.website)) return json({ ok: true });

    const email = asString(payload.email).toLowerCase();
    if (!isValidEmail(email)) return json({ error: "email_required" }, 400);

    const source = asString(payload.source);
    if (!ALLOWED_SOURCES.has(source)) {
      return json({ error: "unexpected_source" }, 400);
    }

    const utmInput = payload.utm && typeof payload.utm === "object"
      ? payload.utm as Record<string, unknown>
      : {};
    const utm: Record<string, string> = {};
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach((key) => {
      utm[key] = asString(utmInput[key]).slice(0, 120);
    });

    const isPdf = source === "interactive-audit-pdf";
    const isFull = source === "interactive-audit-full";
    const isPrivate = source === "private-audit-application";
    const needsContact = isPdf || isFull || isPrivate;
    const contactName = needsContact ? clip(payload.name, 120) : "";
    const phone = needsContact ? clip(payload.phone, 40) : "";

    if (needsContact && contactName.length < 2) {
      return json({ error: "name_required" }, 400);
    }
    if (needsContact && !isValidPhone(phone)) {
      return json({ error: "phone_required" }, 400);
    }

    const privateNotes = isPrivate ? clip(payload.notes, 1200) : "";
    if (isPrivate && !clip(payload.segment, 120)) {
      return json({ error: "segment_required" }, 400);
    }
    if (isPrivate && privateNotes.replace(/\s+/g, "").length < 10) {
      return json({ error: "notes_required" }, 400);
    }

    if (!env.BREVO_API_KEY) {
      return json({ error: "email_service_unavailable" }, 503);
    }

    const meta: LeadMeta = {
      source,
      score: isPdf || isFull || isPrivate ? auditScore(payload.score) : "",
      profile: clip(payload.profile, 120),
      leak: clip(payload.leak, 120),
      bottleneck: clip(payload.bottleneck, 120),
      move: clip(payload.move, 120),
      reportUrl: auditReportUrl(payload.reportUrl, env),
      answers: cleanAnswers(payload.answers),
      contactName,
      phone,
      privateName: isPrivate ? clip(payload.name, 120) : "",
      privateSegment: isPrivate ? privateSegment(payload.segment) : "",
      privateUrgency: isPrivate ? privateUrgency(payload.urgency) : "",
      privateNotes,
    };

    await upsertLead(env, email, utm, meta);

    if (isPrivate) {
      context.waitUntil(
        postEvent(env, email, "private_audit_request", {
          asset: "Private Systems Audit Application",
          page: "https://sys.gabochie.com/free-audit",
          source,
          segment: meta.privateSegment,
          urgency: meta.privateUrgency,
          status: "new",
          score: meta.score === "" ? "" : meta.score,
          dimension: meta.profile,
          leak: meta.leak,
          bottleneck: meta.bottleneck,
          move: meta.move,
          report_url: meta.reportUrl,
        }).catch(() => {
          /* contact is the source of truth; event failure is non-fatal */
        }),
      );
    } else {
      context.waitUntil(
        postEvent(env, email, "lead_magnet_request", {
          asset: isFull
            ? "Full Systems Audit + Solutions Playbook"
            : isPdf
              ? "Branded PDF Systems Audit"
              : "2-Minute Systems Audit",
          page: "https://sys.gabochie.com/free-audit",
          source,
          score: isFull || isPdf ? meta.score : "",
          dimension: isFull || isPdf ? meta.profile : "",
          leak: isFull || isPdf ? meta.leak : "",
          bottleneck: isFull || isPdf ? meta.bottleneck : "",
          move: isFull || isPdf ? meta.move : "",
          report_url: isFull || isPdf ? meta.reportUrl : "",
        }).catch(() => {
          /* contact is the source of truth; event failure is non-fatal */
        }),
      );

      if (isFull) {
        context.waitUntil(
          postEvent(env, email, "full_audit_request", {
            asset: "Full Systems Audit + Solutions Playbook",
            page: "https://sys.gabochie.com/free-audit",
            score: meta.score === "" ? "" : meta.score,
            dimension: meta.profile,
            leak: meta.leak,
            bottleneck: meta.bottleneck,
            move: meta.move,
            report_url: meta.reportUrl,
          }).catch(() => {
            /* contact is the source of truth; event failure is non-fatal */
          }),
        );
      }
    }

    return json({ ok: true, emailRecorded: true, route: isPrivate ? "private" : isPdf ? "pdf" : "lead" });
  } catch (error) {
    console.error(JSON.stringify({
      message: "lead_handler_failed",
      error: error instanceof Error ? error.message : String(error),
    }));
    return json({ error: "internal_error" }, 500);
  }
}
