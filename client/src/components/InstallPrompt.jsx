import { Download, Share, SquarePlus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { appInstalled, rememberInstalled } from "../installState";

const HIDDEN_KEY = "install_prompt_hidden_for";

function signInMoment() {
  try {
    return localStorage.getItem("signed_in_at") || "unknown";
  } catch {
    return "unknown";
  }
}

function hiddenThisSignIn() {
  try {
    return localStorage.getItem(HIDDEN_KEY) === signInMoment();
  } catch {
    return false;
  }
}

function hideThisSignIn() {
  try {
    localStorage.setItem(HIDDEN_KEY, signInMoment());
  } catch {
    return;
  }
}

function runningAsApp() {
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}

function deviceKind() {
  const agent = window.navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(agent) || (agent.includes("Macintosh") && navigator.maxTouchPoints > 1)) return "iphone";
  if (agent.includes("Macintosh") && /Version\/\d+.*Safari/.test(agent) && !/Chrome|Chromium|Edg\//.test(agent)) return "mac-safari";
  return null;
}

const STEPS = {
  iphone: [
    <>Tap <Share size={16} className="mx-0.5 inline-block align-[-3px] text-sky-600" aria-label="Share" /> (at the bottom in Safari, at the top in Chrome)</>,
    <>Choose <SquarePlus size={16} className="mx-0.5 inline-block align-[-3px]" aria-hidden="true" /> <span className="font-semibold">Add to Home Screen</span></>,
    <>Tap <span className="font-semibold">Add</span></>,
  ],
  "mac-safari": [
    <>In the menu bar at the top, click <span className="font-semibold">File</span></>,
    <>Choose <span className="font-semibold">Add to Dock</span></>,
    <>Click <span className="font-semibold">Add</span></>,
  ],
};

export default function InstallPrompt() {
  const [prompt, setPrompt] = useState(null);
  const [kind] = useState(deviceKind);
  const [hidden, setHidden] = useState(() => runningAsApp() || appInstalled() || hiddenThisSignIn());
  const [showSteps, setShowSteps] = useState(false);

  useEffect(() => {
    if (runningAsApp()) {
      rememberInstalled();
      return undefined;
    }
    const capture = (event) => {
      event.preventDefault();
      setPrompt(event);
    };
    const done = () => {
      rememberInstalled();
      setPrompt(null);
      setHidden(true);
    };
    window.addEventListener("beforeinstallprompt", capture);
    window.addEventListener("appinstalled", done);
    return () => {
      window.removeEventListener("beforeinstallprompt", capture);
      window.removeEventListener("appinstalled", done);
    };
  }, []);

  if (hidden || (!prompt && !kind)) return null;

  const later = () => {
    hideThisSignIn();
    setHidden(true);
  };

  const alreadyDone = () => {
    rememberInstalled();
    setHidden(true);
  };

  const install = async () => {
    if (!prompt) return;
    prompt.prompt();
    const choice = await prompt.userChoice;
    setPrompt(null);
    if (choice.outcome === "accepted") rememberInstalled();
    else hideThisSignIn();
    setHidden(true);
  };

  const steps = !prompt && kind ? STEPS[kind] : null;

  return (
    <div className="mb-5 flex items-start gap-3 rounded-2xl border border-brand-100 bg-white p-4 shadow-sm print:hidden" role="region" aria-label="Install the app">
      <img src="/icons/icon-192.png" alt="" className="h-12 w-12 shrink-0 rounded-xl ring-1 ring-brand-100" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-brand-800">Install the Success Academy app</p>
        {steps && showSteps ? (
          <ol className="mt-1 space-y-1 text-sm text-brand-600">
            {steps.map((step, index) => <li key={index}>{index + 1}. {step}</li>)}
          </ol>
        ) : (
          <p className="mt-0.5 text-sm text-brand-500">Open the portal in one tap from your {kind === "mac-safari" ? "Dock" : "home screen"}, like any other app, without going to the browser.</p>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          {prompt && <button type="button" onClick={install} className="btn-primary px-4 py-2"><Download size={16} /> Install app</button>}
          {steps && !showSteps && <button type="button" onClick={() => setShowSteps(true)} className="btn-primary px-4 py-2">Show me how</button>}
          {steps && showSteps && <button type="button" onClick={alreadyDone} className="btn-primary px-4 py-2">I have installed it</button>}
          <button type="button" onClick={later} className="btn-ghost px-4 py-2">Not now</button>
        </div>
      </div>
      <button type="button" onClick={later} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-brand-300 hover:bg-brand-50" aria-label="Close">
        <X size={18} />
      </button>
    </div>
  );
}
