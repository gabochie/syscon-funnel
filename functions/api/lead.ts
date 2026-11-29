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

const MAX_BODY_BYTES = 16 * 1024;

function json(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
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

async function upsertLead(env: LeadEnv, email: string, utm: Record<string, string>): Promise<void> {
  const body: Record<string, unknown> = {
    email,
    updateEnabled: true,
    attributes: {
      LEAD_MAGNET: "5-Minute Systems Audit",
      UTM_SOURCE: utm.utm_source || "",
      UTM_MEDIUM: utm.utm_medium || "",
      UTM_CAMPAIGN: utm.utm_campaign || "",
      LEAD_DATE: new Date().toISOString(),
    },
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

async function postLeadEvent(env: LeadEnv, email: string): Promise<void> {
  const response = await brevoFetch(env, "/events", {
    method: "POST",
    body: JSON.stringify({
      event_name: "lead_magnet_request",
      identifiers: { ext_id: email, email_id: email },
      event_properties: {
        asset: "5-Minute Systems Audit",
        page: "https://sys.gabochie.com/",
      },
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

    if (asString(payload.source) !== "5-minute-systems-audit") {
      return json({ error: "unexpected_source" }, 400);
    }

    const utmInput = payload.utm && typeof payload.utm === "object"
      ? payload.utm as Record<string, unknown>
      : {};
    const utm: Record<string, string> = {};
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach((key) => {
      utm[key] = asString(utmInput[key]).slice(0, 120);
    });

    if (!env.BREVO_API_KEY) {
      return json({ error: "email_service_unavailable" }, 503);
    }

    await upsertLead(env, email, utm);

    context.waitUntil(
      postLeadEvent(env, email).catch(() => {
        /* contact is the source of truth; event failure is non-fatal */
      }),
    );

    return json({ ok: true, emailRecorded: true });
  } catch (error) {
    console.error(JSON.stringify({
      message: "lead_handler_failed",
      error: error instanceof Error ? error.message : String(error),
    }));
    return json({ error: "internal_error" }, 500);
  }
}
