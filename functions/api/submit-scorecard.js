// EA AI Adoption Maturity Scorecard - Cloudflare Pages Function
// Route: POST /api/submit-scorecard
//
// Hybrid model: Jen's lanes (AI domains) measured on Arvind's ruler
// (the AI Adoption Lifecycle: Reactive -> Readiness -> Operationalized -> Defensible).
// No single score. The finding is the SPREAD across lanes.
//
// Sends two emails via Resend in parallel:
//   1. Lane-profile results email to the prospect (reply-to: the page owner)
//   2. Lead notification to the page owner (reply-to: prospect)
//
// Required Cloudflare Pages env vars:
//   RESEND_API_KEY        - Resend API key (re_...)
//   SCORECARD_FROM        - e.g. "EisnerAmper Scorecard <noreply@your-domain.com>"
//   SCORECARD_NOTIFY_TO   - e.g. "leads@your-domain.com"

const LANES = [
  { id: "clinical",    name: "Clinical AI",
    recLow: "Put intake and clinical risk assessment in front of every clinical AI tool before it touches a patient, and build feedback loops into the apps already live." },
  { id: "ehr",         name: "EHR-Embedded AI",
    recLow: "Inventory every AI feature your EHR has already activated, and put a review gate on new ones before they switch on." },
  { id: "enterprise",  name: "Enterprise & Productivity AI",
    recLow: "Set an acceptable-use policy and data-exposure controls for Copilot and ChatGPT before the next rollout, not after." },
  { id: "operational", name: "Operational & Revenue-Cycle AI",
    recLow: "Bring operational AI under one intake process and tie each tool to cost, risk, and outcome tracking." },
  { id: "oversight",   name: "Oversight & Accountability",
    recLow: "Establish accountable AI oversight with board-level reporting and an incident-response path mapped to a response timeline." }
];

const LEVELS = {
  1: { name: "Reactive",        color: "#FF6B6B" },
  2: { name: "Readiness",       color: "#FFB86B" },
  3: { name: "Operationalized", color: "#00D4AA" },
  4: { name: "Defensible",      color: "#26C6DA" }
};

function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}

function analyze(answers) {
  const max = Math.max(...answers), min = Math.min(...answers);
  const highIdx = answers.indexOf(max), lowIdx = answers.indexOf(min);
  const even = (max === min);
  const ranked = answers.map((s, i) => ({ i, s })).sort((a, b) => a.s - b.s);
  let recPick = ranked.filter(o => o.s <= 2).slice(0, 3);
  if (recPick.length === 0) recPick = ranked.slice(0, 2);
  return { max, min, highIdx, lowIdx, even, recPick };
}

function renderProspectEmail({ name, org, answers }) {
  const a = analyze(answers);

  const spreadText = a.even
    ? `Every lane sits at <strong>${LEVELS[a.max].name}</strong>. That's unusually even, and worth pressure-testing whether it holds in practice, lane by lane.`
    : `Your strongest lane is <strong>${escapeHtml(LANES[a.highIdx].name)}</strong> (${LEVELS[a.max].name}). Your most exposed is <strong>${escapeHtml(LANES[a.lowIdx].name)}</strong> (${LEVELS[a.min].name}). The distance between them is exactly where the risk hides.`;

  const laneRows = LANES.map((l, i) => {
    const lvl = LEVELS[answers[i]];
    return `<tr>
      <td style="padding:10px 16px 10px 0;font-size:14px;color:#1A1F2E;">${escapeHtml(l.name)}</td>
      <td style="padding:10px 0;text-align:right;">
        <span style="display:inline-block;font-size:12px;font-weight:700;letter-spacing:.04em;color:#0A1628;background:${lvl.color};border-radius:20px;padding:4px 12px;">${lvl.name}</span>
      </td>
    </tr>`;
  }).join('');

  const recsHtml = a.recPick.map((o, n) => `
    <tr><td style="padding:14px 0;border-bottom:1px solid #E8ECF0;">
      <div style="font-size:15px;color:#1A1F2E;line-height:1.6;">
        <strong style="color:#0B6E5B;">${n + 1}. ${escapeHtml(LANES[o.i].name)} (${LEVELS[o.s].name}).</strong> ${escapeHtml(LANES[o.i].recLow)}
      </div>
    </td></tr>`).join('');

  return `<!doctype html>
<html><body style="margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Helvetica,Arial,sans-serif;background:#F4F6F8;color:#1A1F2E;">
<table cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#F4F6F8;padding:40px 0;">
  <tr><td align="center">
    <table cellpadding="0" cellspacing="0" border="0" width="600" style="max-width:600px;background:#FFFFFF;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(10,22,40,.06);">

      <tr><td style="background:#0A1628;padding:36px 40px;">
        <div style="font-family:Georgia,'Fraunces',serif;font-size:24px;color:#FFFFFF;letter-spacing:-.01em;">EisnerAmper</div>
        <div style="font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#00D4AA;margin-top:6px;">AI Adoption Maturity Profile</div>
      </td></tr>

      <tr><td style="padding:40px 40px 8px 40px;">
        <div style="font-size:14px;color:#6B7280;margin-bottom:10px;">${escapeHtml(name)} &middot; ${escapeHtml(org)}</div>
        <h1 style="font-family:Georgia,'Fraunces',serif;font-size:30px;font-weight:400;line-height:1.18;letter-spacing:-.02em;color:#1A1F2E;margin:0 0 18px 0;">Your AI doesn't have a maturity level. It has a spread.</h1>
      </td></tr>

      <tr><td style="padding:0 40px 24px 40px;">
        <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#F0FAF7;border-left:4px solid #0B6E5B;border-radius:8px;">
          <tr><td style="padding:16px 20px;font-size:15px;line-height:1.6;color:#1A1F2E;">${spreadText}</td></tr>
        </table>
      </td></tr>

      <tr><td style="padding:0 40px 8px 40px;">
        <div style="font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#0B6E5B;margin-bottom:6px;">Your five lanes, today</div>
        <table cellpadding="0" cellspacing="0" border="0" width="100%">${laneRows}</table>
      </td></tr>

      <tr><td style="padding:20px 40px 8px 40px;">
        <p style="font-size:14px;line-height:1.7;color:#3A4256;margin:0;">This is the three-minute version of EisnerAmper's AI Adoption Maturity Report Card. The full assessment grades each lane across five pillars and the AI adoption lifecycle, against standards built from 20+ years of patient-safety practice. Governed in some lanes, exposed in others, is the most common finding, and the most fixable.</p>
      </td></tr>

      <tr><td style="padding:24px 40px 8px 40px;">
        <h2 style="font-family:Georgia,'Fraunces',serif;font-size:22px;font-weight:400;color:#1A1F2E;margin:0 0 8px 0;">Where to move first</h2>
        <table cellpadding="0" cellspacing="0" border="0" width="100%">${recsHtml}</table>
      </td></tr>

      <tr><td style="padding:28px 40px 40px 40px;">
        <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background:rgba(11,110,91,.07);border:1px solid rgba(11,110,91,.22);border-radius:10px;">
          <tr><td style="padding:24px 28px;">
            <div style="font-family:Georgia,'Fraunces',serif;font-size:20px;color:#1A1F2E;margin-bottom:8px;">See your full Report Card</div>
            <div style="font-size:14px;color:#3A4256;line-height:1.6;margin-bottom:14px;">A 30-minute discussion with EisnerAmper's Healthcare AI Practice. We map every lane against EA standards, then deliver a Remediation Plan and an Accelerated Adoption Roadmap, so the gaps above become a sequence you can actually work.</div>
            <div style="font-size:13px;color:#6B7280;font-style:italic;">Reply to this email to book a time. Our team will reach out within one business day.</div>
          </td></tr>
        </table>
      </td></tr>

      <tr><td style="background:#F4F6F8;padding:20px 40px;font-size:12px;color:#6B7280;text-align:center;">
        &copy; 2026 EisnerAmper LLP &middot; <a href="https://www.eisneramper.com" style="color:#6B7280;text-decoration:underline;">eisneramper.com</a>
      </td></tr>

    </table>
  </td></tr>
</table>
</body></html>`;
}

function renderNotifyEmail({ name, email, org, role, answers, timestamp }) {
  const a = analyze(answers);
  const laneRows = LANES.map((l, i) =>
    `<tr><td style="padding:4px 12px 4px 0;color:#6B7280;font-size:13px;">${escapeHtml(l.name)}</td><td style="padding:4px 0;font-size:13px;"><strong>${LEVELS[answers[i]].name}</strong></td></tr>`).join('');
  const exposed = a.even ? `All lanes ${LEVELS[a.max].name}` : `${LANES[a.lowIdx].name} (${LEVELS[a.min].name})`;
  return `<!doctype html><html><body style="font-family:-apple-system,Inter,Arial,sans-serif;color:#1A1F2E;padding:24px;">
    <h2 style="margin:0 0 12px 0;">New EA Scorecard Lead ... most exposed: ${escapeHtml(exposed)}</h2>
    <table cellpadding="0" cellspacing="0" border="0" style="font-size:14px;line-height:1.6;">
      <tr><td style="padding-right:16px;color:#6B7280;">Name</td><td><strong>${escapeHtml(name)}</strong></td></tr>
      <tr><td style="padding-right:16px;color:#6B7280;">Email</td><td><a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></td></tr>
      <tr><td style="padding-right:16px;color:#6B7280;">Organization</td><td>${escapeHtml(org)}</td></tr>
      <tr><td style="padding-right:16px;color:#6B7280;">Role</td><td>${escapeHtml(role)}</td></tr>
      <tr><td style="padding-right:16px;color:#6B7280;">Submitted</td><td>${escapeHtml(timestamp)}</td></tr>
    </table>
    <h3 style="margin:20px 0 8px 0;font-size:14px;color:#6B7280;text-transform:uppercase;letter-spacing:.1em;">Lane Profile</h3>
    <table cellpadding="0" cellspacing="0" border="0">${laneRows}</table>
    <p style="margin-top:24px;font-size:12px;color:#9CA3AF;">Reply directly to this lead at <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a>.</p>
  </body></html>`;
}

async function resendSend(apiKey, payload) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Resend ${res.status}: ${text}`);
  }
  return res.json();
}

function json(status, body) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

export async function onRequestPost({ request, env }) {
  let data;
  try { data = await request.json(); }
  catch { return json(400, { error: 'Invalid JSON' }); }

  const { name, email, org, role, answers, timestamp } = data;
  if (!name || !email || !org || !role || !Array.isArray(answers) || answers.length !== 5) {
    return json(400, { error: 'Missing or invalid fields' });
  }
  if (!answers.every(s => Number.isInteger(s) && s >= 1 && s <= 4)) {
    return json(400, { error: 'Invalid lane scores' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json(400, { error: 'Invalid email' });
  }

  const apiKey = env.RESEND_API_KEY;
  const from = env.SCORECARD_FROM || 'Scorecard <noreply@CHANGE-ME-your-domain>';
  const notifyTo = env.SCORECARD_NOTIFY_TO || 'CHANGE-ME@your-domain';

  if (!apiKey) {
    console.error('RESEND_API_KEY not set');
    return json(500, { error: 'Email service not configured' });
  }

  const ctx = { name, email, org, role, answers, timestamp: timestamp || new Date().toISOString() };

  try {
    await Promise.all([
      resendSend(apiKey, {
        from,
        to: [email],
        subject: `Your AI Adoption Maturity Profile · EisnerAmper`,
        html: renderProspectEmail(ctx),
        reply_to: notifyTo
      }),
      resendSend(apiKey, {
        from,
        to: [notifyTo],
        subject: `[EA Scorecard] ${name} @ ${org}`,
        html: renderNotifyEmail(ctx),
        reply_to: email
      })
    ]);
    return json(200, { ok: true });
  } catch (err) {
    console.error('Scorecard submit failed:', err.message);
    return json(502, { error: 'Email delivery failed', detail: err.message });
  }
}

export async function onRequestOptions() {
  return new Response(null, { status: 204 });
}
