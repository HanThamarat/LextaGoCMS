import { LOGO_CID, type MailMessage } from "../../domain/notification/Mailer";

const HTML_ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

export const escapeHtml = (value: string): string => value.replace(/[&<>"']/g, (ch) => HTML_ENTITIES[ch]);

/** One line only — user text must never inject headers through the subject. */
export const oneLine = (value: string, max = 120): string => value.replace(/[\r\n\u2028\u2029]+/g, " ").trim().slice(0, max);

interface Row {
  label: string;
  value: string;
}

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";

/**
 * Branded, table-based layout (inline styles only — mail clients strip <style>): dark header with the logo,
 * white card, indigo button, quiet footer. Every dynamic value is escaped.
 */
function layout(opts: { preheader: string; heading: string; intro?: string; rows: Row[]; cta?: { label: string; url: string } }): Pick<MailMessage, "html" | "text"> {
  const rows = opts.rows
    .map(
      (r, i) =>
        `<tr><td style="padding:12px 16px 12px 0;${i ? "border-top:1px solid #ececf1;" : ""}font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#6b7185;vertical-align:top;white-space:nowrap;font-family:${FONT}">${escapeHtml(r.label)}</td>` +
        `<td style="padding:12px 0;${i ? "border-top:1px solid #ececf1;" : ""}font-size:15px;line-height:22px;color:#0b0d14;font-family:${FONT}">${escapeHtml(r.value).replace(/\n/g, "<br>")}</td></tr>`,
    )
    .join("");
  const intro = opts.intro
    ? `<p style="margin:0 0 20px;font-size:15px;line-height:24px;color:#454b5e;font-family:${FONT}">${escapeHtml(opts.intro)}</p>`
    : "";
  const cta = opts.cta
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:28px"><tr><td style="border-radius:999px;background:#5b4bff">` +
      `<a href="${escapeHtml(opts.cta.url)}" style="display:inline-block;padding:13px 26px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:999px;font-family:${FONT}">${escapeHtml(opts.cta.label)} &rarr;</a></td></tr></table>`
    : "";
  const html =
    `<!doctype html><html><body style="margin:0;padding:0;background:#f4f2ec">` +
    `<div style="display:none;max-height:0;overflow:hidden;opacity:0">${escapeHtml(opts.preheader)}</div>` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f2ec"><tr><td align="center" style="padding:32px 16px">` +
    `<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="width:100%;max-width:560px;border-radius:20px;overflow:hidden;background:#ffffff">` +
    // header
    `<tr><td style="background:#0b0d14;padding:24px 32px"><table role="presentation" cellpadding="0" cellspacing="0"><tr>` +
    `<td style="vertical-align:middle"><img src="cid:${LOGO_CID}" width="36" height="36" alt="Lextago" style="display:block;border:0;border-radius:10px"></td>` +
    `<td style="vertical-align:middle;padding-left:12px;font-size:22px;font-weight:600;letter-spacing:-.04em;color:#fbfaf7;font-family:${FONT}">lextago</td>` +
    `<td style="vertical-align:middle;padding-left:12px"><span style="font-size:10px;letter-spacing:.22em;color:#9ca1b2;font-family:'SFMono-Regular',Menlo,Consolas,monospace">SOFTWARE STUDIO</span></td>` +
    `</tr></table></td></tr>` +
    // body
    `<tr><td style="padding:36px 32px 32px">` +
    `<h1 style="margin:0 0 12px;font-size:24px;line-height:30px;letter-spacing:-.02em;color:#0b0d14;font-family:${FONT}">${escapeHtml(opts.heading)}</h1>${intro}` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:8px;border-top:1px solid #ececf1;border-bottom:1px solid #ececf1">${rows}</table>${cta}` +
    `</td></tr>` +
    // footer
    `<tr><td style="background:#faf9f6;padding:20px 32px;font-size:12px;line-height:18px;color:#6b7185;font-family:${FONT}">` +
    `You receive this because of your notification settings in the Lextago admin panel.<br>Lextago Software Studio · Bangkok</td></tr>` +
    `</table></td></tr></table></body></html>`;
  const text = [
    opts.heading,
    ...(opts.intro ? ["", opts.intro] : []),
    "",
    ...opts.rows.map((r) => `${r.label}: ${r.value}`),
    ...(opts.cta ? ["", `${opts.cta.label}: ${opts.cta.url}`] : []),
    "",
    "— Lextago Software Studio, Bangkok",
  ].join("\n");
  return { html, text };
}

export function newLeadEmail(lead: { name: string; email: string; scope: string; source: string }, url: string): Omit<MailMessage, "to"> {
  return {
    subject: `New brief from ${oneLine(lead.name, 80)}`,
    ...layout({
      preheader: `${oneLine(lead.name, 60)} sent a brief: ${oneLine(lead.scope, 80)}`,
      heading: "You have a new brief",
      intro: "Someone just reached out. Reply soon — the first answer usually wins the project.",
      rows: [
        { label: "Name", value: lead.name },
        { label: "Email", value: lead.email },
        { label: "Source", value: lead.source },
        { label: "Project scope", value: lead.scope },
      ],
      cta: { label: "Open Leads & Briefs", url },
    }),
  };
}

export function taskAssignedEmail(
  task: { ref: string; title: string; priority: string; dueDate: string | null; projectName: string },
  assignedBy: string | null,
  assigneeName: string,
  url: string,
): Omit<MailMessage, "to"> {
  return {
    subject: `Task assigned to you: ${oneLine(task.ref, 20)} ${oneLine(task.title, 100)}`,
    ...layout({
      preheader: `${oneLine(task.ref, 20)} · ${oneLine(task.title, 80)}`,
      heading: `Hi ${oneLine(assigneeName, 80)}, you have a new task`,
      intro: assignedBy ? `${oneLine(assignedBy, 80)} assigned this task to you.` : "A task was assigned to you.",
      rows: [
        { label: "Task", value: `${task.ref} · ${task.title}` },
        { label: "Project", value: task.projectName },
        { label: "Priority", value: task.priority },
        { label: "Due", value: task.dueDate ?? "—" },
      ],
      cta: { label: "Open task board", url },
    }),
  };
}
