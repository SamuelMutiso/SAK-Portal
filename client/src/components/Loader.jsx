import { CloudOff, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { LOAD_FAILED, retryPage } from "../pageLoad";

export default function Loader({ label = "Loading..." }) {
  const [problem, setProblem] = useState(null);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    let showing;
    const failed = (event) => {
      clearTimeout(showing);
      showing = setTimeout(() => setProblem(event.detail), 400);
    };
    const waiting = setTimeout(() => setSlow(true), 7000);
    window.addEventListener(LOAD_FAILED, failed);
    return () => {
      clearTimeout(showing);
      clearTimeout(waiting);
      window.removeEventListener(LOAD_FAILED, failed);
    };
  }, []);

  if (problem) {
    return (
      <div className="card mx-auto my-8 flex max-w-md flex-col items-center gap-3 py-10 text-center" role="alert">
        <CloudOff size={32} className="text-brand-300" />
        <p className="font-semibold text-brand-800">This page could not load</p>
        <p className="text-sm text-brand-500">{problem}</p>
        <button type="button" onClick={retryPage} className="btn-primary"><RefreshCw size={16} /> Try again</button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-brand-500" role="status">
      <div className="flex items-center gap-3">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-200 border-t-brand-700" />
        <span className="text-sm font-semibold">{label}</span>
      </div>
      {slow && <p className="text-center text-sm text-brand-400">Still working. The first page of the day can take up to a minute.</p>}
    </div>
  );
}
