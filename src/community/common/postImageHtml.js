import DOMPurify from "dompurify";
import { getApiUrl } from "../../common/apiClient";

function parseHtml(html) {
  const template = document.createElement("template");
  template.innerHTML = DOMPurify.sanitize(String(html ?? ""), {
    ADD_ATTR: ["data-file-id"],
  });
  return template;
}

function getFileId(image) {
  const value = Number(image.getAttribute("data-file-id"));
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}

function isAllowedImageUrl(value) {
  if (typeof value !== "string" || value.trim() === "") return false;
  if (value.startsWith("/files/")) return !value.includes("..");
  try {
    const url = new URL(value);
    if (url.protocol === "https:") return !url.username && !url.password;
    return (
      url.protocol === "http:" &&
      ["localhost", "127.0.0.1", "::1"].includes(url.hostname) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}

export function resolvePostImageUrl(value) {
  if (!isAllowedImageUrl(value)) return null;
  return value.startsWith("/files/") ? getApiUrl(value) : value;
}

export function dehydratePostImages(html) {
  const template = parseHtml(html);
  template.content.querySelectorAll("img").forEach((image) => {
    const fileId = getFileId(image);
    if (!fileId) {
      image.remove();
      return;
    }
    [...image.attributes].forEach((attribute) => {
      if (attribute.name !== "data-file-id")
        image.removeAttribute(attribute.name);
    });
    image.setAttribute("data-file-id", String(fileId));
  });
  return template.innerHTML;
}

export function removePostImages(html) {
  const template = parseHtml(html);
  const images = template.content.querySelectorAll("img");
  if (images.length === 0) return String(html ?? "");
  images.forEach((image) => image.remove());
  return template.innerHTML;
}

export function hydratePostImages(html, files = []) {
  const imageUrls = new Map(
    files
      .map(({ fileId, fileUrl }) => [fileId, resolvePostImageUrl(fileUrl)])
      .filter(
        ([fileId, fileUrl]) =>
          Number.isSafeInteger(fileId) && fileId > 0 && fileUrl,
      ),
  );
  const template = parseHtml(html);
  template.content.querySelectorAll("img").forEach((image) => {
    const fileId = getFileId(image);
    const fileUrl = imageUrls.get(fileId);
    if (!fileUrl) {
      image.remove();
      return;
    }
    [...image.attributes].forEach((attribute) => {
      if (attribute.name !== "data-file-id")
        image.removeAttribute(attribute.name);
    });
    image.setAttribute("data-file-id", String(fileId));
    image.setAttribute("src", fileUrl);
  });
  return template.innerHTML;
}
