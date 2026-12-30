import type { BlogContentBlock } from "@/lib/blogAdmin";
import { sanitizeBlogDocument } from "./blogMarkup.js";

export const sanitizeBlogHtml = (value: string) => {
  if (!value.trim() || typeof DOMParser === "undefined") return value;
  const document = new DOMParser().parseFromString(`<div>${value}</div>`, "text/html");
  const root = document.body.firstElementChild;
  return root ? sanitizeBlogDocument(root) : "";
};

const escapeHtml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const safeBlockHref = (block: BlogContentBlock) => {
  const url = block.url?.trim() ?? "";
  if (block.linkKind === "internal") {
    return url.startsWith("/") && !url.startsWith("//") ? url : "#";
  }
  return /^https:\/\//i.test(url) ? url : "#";
};

/** Converts the editor's structured blocks into the public article body. Rich
 * HTML is sanitized in the browser before rendering and is also sanitized on
 * every editor save; the remaining block types are escaped here. */
export const renderBlogBlocksToHtml = (blocks: BlogContentBlock[]) =>
  blocks.map((block) => {
    if (block.type === "rich_html" || (block.type === "paragraph" && block.html?.trim())) {
      return sanitizeBlogHtml(block.html ?? "");
    }

    if (block.type === "heading") {
      const level = Math.min(6, Math.max(1, block.level ?? 2));
      return `<h${level}>${escapeHtml(block.text)}</h${level}>`;
    }

    if (block.type === "bulleted_list" || block.type === "numbered_list") {
      const tag = block.type === "bulleted_list" ? "ul" : "ol";
      const items = (block.items ?? []).filter((item) => item.trim()).map((item) => `<li>${escapeHtml(item)}</li>`).join("");
      return items ? `<${tag}>${items}</${tag}>` : "";
    }

    if (block.type === "quote") return `<blockquote>${escapeHtml(block.text)}</blockquote>`;
    if (block.type === "callout") return `<aside>${escapeHtml(block.text)}</aside>`;

    if (block.type === "link") {
      const href = escapeHtml(safeBlockHref(block));
      const externalAttributes = block.linkKind === "external" && block.openInNewTab
        ? ' target="_blank" rel="noopener noreferrer"'
        : "";
      return `<p><a href="${href}"${externalAttributes}>${escapeHtml(block.text || block.url || "Link")}</a></p>`;
    }

    return `<p>${escapeHtml(block.text)}</p>`;
  }).join("");

export const blogBlocksPlainText = (blocks: BlogContentBlock[]) => {
  const html = renderBlogBlocksToHtml(blocks);
  if (typeof DOMParser === "undefined") return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  return new DOMParser().parseFromString(html, "text/html").body.textContent?.replace(/\s+/g, " ").trim() ?? "";
};
import type { BlogContentBlock } from "@/lib/blogAdmin";
