export async function readApiErrorMessage(error, fallbackMessage) {
  const response = error?.response;
  if (!response) return fallbackMessage;

  try {
    const clonedResponse = response.clone();
    const contentType = clonedResponse.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      const body = await clonedResponse.json();
      const message =
        body?.message ||
        body?.detail ||
        body?.reason ||
        body?.errorMessage ||
        body?.error;
      return typeof message === "string" && message.trim()
        ? message.trim()
        : fallbackMessage;
    }

    const text = await clonedResponse.text();
    return text.trim() || fallbackMessage;
  } catch {
    return fallbackMessage;
  }
}
