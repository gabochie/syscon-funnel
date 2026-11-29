interface WebhookEnv {
  BREVO_API_KEY?: string;
  SELAR_WEBHOOK_SECRET?: string;
  BREVO_LIST_ID?: string;
  BREVO_AUTOMATION_ID?: string;
  PUBLIC_SITE_ORIGIN?: string;
}

interface WebhookContext {
  request: Request;
  env: WebhookEnv;
  waitUntil(promise: Promise<unknown>): void;
}

interface Buyer {
  email: string;
  name: string;
  amount: number;
  currency: string;
  productId: string;
}

const MAX_BODY_BYTES = 64 * 1024;
const SELAR_PRODUCT_ID = "525zm7235j";
const DELIVERY_DATE = "2027-01-15";

function json(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}

function log(level: "log" | "error", message: string, extra: Record<string, unknown> = {}): void {
  const line = JSON.stringify({ message, ...extra });
  if (level === "error") console.error(line);
  else console.log(line);
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function firstString(...values: unknown[]): string {
  for (const value of values) {
    const text = asString(value);
    if (text) return text;
  }
  return "";
}

function parseAmount(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  const cleaned = asString(value).replace(/,/g, "");
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function timingSafeEqual(a: string, b: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const [aHash, bHash] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(a)),
    crypto.subtle.digest("SHA-256", encoder.encode(b)),
  ]);
  return crypto.subtle.timingSafeEqual(aHash, bHash);
}

async function verifySelarRequest(raw: string, request: Request, env: WebhookEnv): Promise<boolean> {
  const secret = env.SELAR_WEBHOOK_SECRET;
  if (!secret) {
    log("error", "selar_webhook_secret_missing");
    return false;
  }

  const signature = request.headers.get("x-selar-signature");
  if (signature) {
    try {
      const key = await crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(secret),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"],
      );
      const signed = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(raw));
      const expected = Array.from(new Uint8Array(signed))
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("");
      const provided = signature.replace(/^sha256=/i, "");
      return await timingSafeEqual(expected, provided);
    } catch (error) {
      log("error", "hmac_verification_failed", { error: String(error) });
      return false;
    }
  }

  const token = request.headers.get("x-webhook-token");
  if (token) return await timingSafeEqual(token, secret);

  return false;
}

function originAllowed(request: Request, env: WebhookEnv): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;

  const expected = env.PUBLIC_SITE_ORIGIN || "https://sys.gabochie.com";
  const allowed = new Set([
    expected,
    "http://localhost:8788",
    "http://127.0.0.1:8788",
  ]);

  return allowed.has(origin);
}

function extractBuyer(payload: Record<string, unknown>): Buyer | null {
  const data = (payload.data && typeof payload.data === "object" ? payload.data : {}) as Record<string, unknown>;
  const customer = (payload.customer && typeof payload.customer === "object" ? payload.customer : {}) as Record<string, unknown>;
  const buyerObject = (payload.buyer && typeof payload.buyer === "object" ? payload.buyer : {}) as Record<string, unknown>;

  const email = firstString(
    payload.email,
    customer.email,
    buyerObject.email,
    data.email,
    (data.customer as Record<string, unknown> | undefined)?.email,
  ).toLowerCase();

  if (!isValidEmail(email)) return null;

  const amount = parseAmount(
    payload.amount ?? payload.total ?? payload.price ?? data.amount ?? data.total ?? data.price,
  );
  const currency = firstString(payload.currency, data.currency).toUpperCase() || "USD";
  const productId = firstString(
    payload.product_id,
    payload.productId,
    (payload.product as Record<string, unknown> | undefined)?.id,
    data.product_id,
    data.productId,
  );

  return {
    email,
    name: firstString(payload.name, customer.name, buyerObject.name, data.name),
    amount,
    currency,
    productId,
  };
}

async function brevoFetch(env: WebhookEnv, path: string, init: RequestInit): Promise<Response> {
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

async function upsertContact(env: WebhookEnv, buyer: Buyer): Promise<void> {
  const body: Record<string, unknown> = {
    email: buyer.email,
    updateEnabled: true,
    attributes: {
      FIRSTNAME: buyer.name,
      PURCHASE_DATE: new Date().toISOString(),
      PRICE_PAID: 47,
      DELIVERY_DATE: DELIVERY_DATE,
      SOURCE: "Selar presale — Systems Consciousness 101",
    },
  };

  if (env.BREVO_LIST_ID) {
    const listId = Number.parseInt(env.BREVO_LIST_ID, 10);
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

async function postPurchaseEvent(env: WebhookEnv, buyer: Buyer): Promise<void> {
  const body = {
    event_name: "presale_purchase",
    identifiers: {
      ext_id: buyer.email,
      email_id: buyer.email,
    },
    contact_properties: {
      EMAIL: buyer.email,
      FIRSTNAME: buyer.name || "Buyer",
      PRICE_PAID: 47,
    },
    event_properties: {
      amount: 47,
      currency: "USD",
      product_id: SELAR_PRODUCT_ID,
      delivery_date: DELIVERY_DATE,
    },
    event_date: new Date().toISOString(),
  };

  const response = await brevoFetch(env, "/events", {
    method: "POST",
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Brevo event request failed (${response.status})`);
  }
}

export function onRequest(): Response {
  return json({ error: "method_not_allowed" }, 405);
}

export async function onRequestPost(context: WebhookContext): Promise<Response> {
  try {
    const { request, env } = context;

    const contentLength = Number.parseInt(request.headers.get("content-length") || "0", 10) || 0;
    if (contentLength > MAX_BODY_BYTES) {
      return json({ error: "payload_too_large" }, 413);
    }

    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) {
      return json({ error: "payload_too_large" }, 413);
    }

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

    const isManualConfirm = asString(payload.mode) === "manual-confirm";

    if (isManualConfirm) {
      if (!originAllowed(request, env)) {
        log("error", "manual_confirm_origin_rejected");
        return json({ error: "origin_not_allowed" }, 403);
      }
    } else {
      const verified = await verifySelarRequest(raw, request, env);
      if (!verified) {
        log("error", "selar_signature_rejected");
        return json({ error: "unauthorized" }, 401);
      }
    }

    const buyer = extractBuyer(payload);
    if (!buyer) {
      return json({ error: "email_required" }, 400);
    }

    if (buyer.amount !== 47 || buyer.currency !== "USD") {
      log("error", "unexpected_order_value", { amount: buyer.amount, currency: buyer.currency });
      return json({ error: "unexpected_order_value" }, 400);
    }

    if (buyer.productId && !buyer.productId.includes(SELAR_PRODUCT_ID)) {
      log("error", "unexpected_product", { productId: buyer.productId });
      return json({ error: "unexpected_product" }, 400);
    }

    if (!env.BREVO_API_KEY) {
      log("error", "brevo_api_key_missing", { emailDomain: buyer.email.split("@")[1] });
      return json({ error: "email_service_unavailable" }, 503);
    }

    await upsertContact(env, buyer);

    context.waitUntil(
      postPurchaseEvent(env, buyer).catch((error: unknown) => {
        log("error", "purchase_event_failed", {
          emailDomain: buyer.email.split("@")[1],
          error: String(error),
        });
      }),
    );

    log("log", "buyer_recorded", { emailDomain: buyer.email.split("@")[1], mode: isManualConfirm ? "manual" : "webhook" });

    return json({ ok: true, emailRecorded: true });
  } catch (error) {
    log("error", "webhook_handler_failed", { error: error instanceof Error ? error.message : String(error) });
    return json({ error: "internal_error" }, 500);
  }
}
