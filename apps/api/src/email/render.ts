import { BRAND } from "@workspace/schemas/brand"

import type { EmailTemplate } from "./messages"

/** What `SendEmail.send` takes besides the addresses. */
export type RenderedEmail = { subject: string; text: string; html: string }

const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (character) => ESCAPES[character] ?? "")
}

/** Plain text first: some readers show only it, and it never fails to render. */
function renderText(copy: EmailTemplate, url: string): string {
  return [
    ...copy.lines,
    `${copy.action}: ${url}`,
    ...copy.after,
    `${BRAND.name}`,
  ].join("\n\n")
}

const paragraph =
  'style="margin:0 0 16px;font-size:16px;line-height:24px;color:#18181b"'

// Inline styles only: mail apps drop <style> blocks and every stylesheet.
function renderHtml(copy: EmailTemplate, url: string): string {
  const lines = copy.lines
    .map((line) => `<p ${paragraph}>${escapeHtml(line)}</p>`)
    .join("")
  const after = copy.after
    .map((line) => `<p ${paragraph}>${escapeHtml(line)}</p>`)
    .join("")
  const href = escapeHtml(url)
  return [
    '<!doctype html><html><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    `<title>${escapeHtml(copy.subject)}</title></head>`,
    '<body style="margin:0;padding:24px;background:#f4f4f5;font-family:Helvetica,Arial,sans-serif">',
    `<div style="display:none;max-height:0;overflow:hidden">${escapeHtml(copy.preview)}</div>`,
    '<div style="max-width:480px;margin:0 auto;padding:32px;background:#ffffff;border-radius:12px">',
    `<p style="margin:0 0 24px;font-size:20px;font-weight:700;color:#18181b">${escapeHtml(BRAND.name)}</p>`,
    lines,
    `<p style="margin:24px 0"><a href="${href}" style="display:inline-block;padding:14px 24px;background:#f59e0b;color:#18181b;font-size:16px;font-weight:700;text-decoration:none;border-radius:8px">${escapeHtml(copy.action)}</a></p>`,
    after,
    `<p style="margin:24px 0 0;font-size:13px;line-height:20px;color:#52525b">${escapeHtml(copy.linkHelp)}<br><a href="${href}" style="color:#52525b;word-break:break-all">${href}</a></p>`,
    "</div></body></html>",
  ].join("")
}

/** One email, as text and HTML, from its copy and the link its button opens. */
export function renderEmail(copy: EmailTemplate, url: string): RenderedEmail {
  return {
    subject: copy.subject,
    text: renderText(copy, url),
    html: renderHtml(copy, url),
  }
}
