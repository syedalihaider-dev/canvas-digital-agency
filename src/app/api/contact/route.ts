import { COMPANY, SITE } from "@/lib/constants";
import { validateContact, type ContactPayload, type ContactResponse } from "@/lib/contact";

/**
 * Contact lead endpoint.
 *
 * The live site posts its form to a PHP mail handler (`mail.php`) that owns the
 * SMTP credentials. This route preserves that integration: it validates the
 * lead server-side and forwards it — using the legacy field names n/p/e/s/m —
 * to CONTACT_FORWARD_URL. No credentials ever reach the browser.
 *
 * If the endpoint is not configured or the upstream rejects the request, the
 * client receives an explicit error (never a false success).
 */
export async function POST(request: Request): Promise<Response> {
  let body: Partial<ContactPayload>;
  try {
    body = (await request.json()) as Partial<ContactPayload>;
  } catch {
    return json({ ok: false, error: "failed", message: "Invalid request." }, 400);
  }

  // Bots fill hidden fields; accept silently so they don't retry.
  if (body.website) return json({ ok: true }, 200);

  const fields = validateContact(body);
  if (Object.keys(fields).length > 0) return json({ ok: false, error: "invalid", fields }, 422);

  const endpoint = process.env.CONTACT_FORWARD_URL;
  if (!endpoint) {
    console.error("[contact] CONTACT_FORWARD_URL is not configured — lead not sent.");
    return json(
      {
        ok: false,
        error: "unavailable",
        message: `Our form is temporarily unavailable. Please email us at ${COMPANY.email}.`,
      },
      503,
    );
  }

  const referer = request.headers.get("referer") ?? `${SITE.url}/`;
  const form = new URLSearchParams({
    n: body.name!.trim(),
    p: body.phone!.trim(),
    e: body.email!.trim(),
    s: body.company!.trim(),
    m: (body.message ?? "").trim(),
    pageurl: `${SITE.url}/`,
    fullpageurl: referer,
    lb_source: "website-homepage",
  });

  try {
    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: form,
      // PHP handlers commonly answer with a redirect to a thank-you page.
      redirect: "manual",
      signal: AbortSignal.timeout(12_000),
    });
    const accepted = upstream.status >= 200 && upstream.status < 400;
    if (!accepted) {
      console.error(`[contact] Upstream responded ${upstream.status}.`);
      return json({ ok: false, error: "failed", message: failureMessage() }, 502);
    }
    return json({ ok: true }, 200);
  } catch (error) {
    console.error("[contact] Forwarding failed:", error);
    return json({ ok: false, error: "failed", message: failureMessage() }, 502);
  }
}

function failureMessage(): string {
  return `We couldn't send your message just now. Please try again, or email us at ${COMPANY.email}.`;
}

function json(payload: ContactResponse, status: number): Response {
  return Response.json(payload, { status, headers: { "cache-control": "no-store" } });
}
