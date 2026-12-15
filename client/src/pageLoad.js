export const LOAD_FAILED = "portal:load-failed";
export const RETRY_PAGE = "portal:retry-page";

export function reportLoadFailure(message) {
  window.dispatchEvent(new CustomEvent(LOAD_FAILED, { detail: message }));
}

export function retryPage() {
  window.dispatchEvent(new Event(RETRY_PAGE));
}
