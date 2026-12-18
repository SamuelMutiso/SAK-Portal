const KEY = "app_installed";

export function appInstalled() {
  try {
    return localStorage.getItem(KEY) === "yes";
  } catch {
    return false;
  }
}

export function rememberInstalled() {
  try {
    localStorage.setItem(KEY, "yes");
  } catch {
    return;
  }
}

export function clearSavedData() {
  const installed = appInstalled();
  try {
    localStorage.clear();
  } catch {
    return;
  }
  if (installed) rememberInstalled();
}
