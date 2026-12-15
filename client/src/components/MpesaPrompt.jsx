import { AlertTriangle, Ban, Check, CheckCircle2, Clock, KeyRound, Loader2, ReceiptText, RefreshCw, Smartphone, Wallet } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../api/client";
import { formatKes } from "../constants";
import { feesBase } from "../roles";

const CHECK_EVERY = 4000;
const MAX_CHECKS = 30;
const PRACTICE_PAUSE = 2500;

const OUTCOMES = {
  wrong_pin: { icon: KeyRound, title: "Wrong M-Pesa PIN", text: "The PIN entered was not correct.", safe: true },
  cancelled: { icon: Ban, title: "Prompt cancelled", text: "The M-Pesa prompt was cancelled on the phone.", safe: true },
  no_pin: { icon: Clock, title: "No PIN entered", text: "The prompt closed before a PIN was entered. Check that the phone is on and unlocked.", safe: true },
  funds: { icon: Wallet, title: "Not enough money", text: "That M-Pesa account does not have enough money for this amount. Try a smaller amount or another number.", safe: true },
  no_reply: { icon: Clock, title: "No reply from M-Pesa yet", text: "If the PIN was entered, the payment may still be on its way. Check again before paying a second time.", waiting: true },
  unconfirmed: { icon: AlertTriangle, title: "M-Pesa did not confirm", text: "If an M-Pesa message says money was sent, keep it and call the school office before paying again.", waiting: true },
};

function outcomeFor(payment) {
  return OUTCOMES[payment.reason] || { icon: AlertTriangle, title: "Payment did not go through", text: payment.note || "M-Pesa did not complete the payment.", safe: true };
}

function Steps({ staff }) {
  const steps = [
    { label: "Prompt sent", state: "done" },
    { label: staff ? "Parent enters PIN" : "Enter your PIN", state: "now" },
    { label: "Receipt ready", state: "next" },
  ];
  return (
    <ol className="grid grid-cols-3 gap-2">
      {steps.map(({ label, state }) => (
        <li key={label} className="space-y-1.5">
          <span className={`block h-1.5 rounded-full ${state === "done" ? "bg-emerald-600" : state === "now" ? "animate-pulse bg-emerald-400 motion-reduce:animate-none" : "bg-emerald-100"}`} />
          <span className={`flex items-center gap-1 text-xs font-semibold ${state === "next" ? "text-brand-400" : "text-emerald-800"}`}>
            {state === "done" && <Check size={13} />} {label}
          </span>
        </li>
      ))}
    </ol>
  );
}

export default function MpesaPrompt({ student, balance, defaultPhone, onPaid, staff = false }) {
  const [form, setForm] = useState({ amount: balance > 0 ? String(balance) : "", phone: defaultPhone || "" });
  const [stage, setStage] = useState("form");
  const [payment, setPayment] = useState(null);
  const [practice, setPractice] = useState(false);
  const [outcome, setOutcome] = useState(null);
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);
  const role = useSelector((state) => state.auth.user.role);
  const receiptPath = (item) => (role === "parent" ? `/parent/receipts/${item.id}` : `${feesBase(role)}/receipts/${item.id}`);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    setForm((current) => ({ ...current, amount: balance > 0 ? String(balance) : "" }));
  }, [balance]);

  function finish(paid) {
    setPayment(paid);
    setStage("paid");
    onPaid(paid);
  }

  async function check(item, left) {
    let current = item;
    try {
      current = (await api.get(`/payments/${item.id}`)).data;
    } catch {
      current = item;
    }
    if (current.status === "completed") {
      finish(current);
    } else if (current.status === "failed") {
      setOutcome(outcomeFor(current));
      setStage("stopped");
    } else if (left <= 0) {
      setOutcome(OUTCOMES.no_reply);
      setStage("stopped");
    } else {
      timer.current = setTimeout(() => check(item, left - 1), CHECK_EVERY);
    }
  }

  async function send(event) {
    event.preventDefault();
    setSending(true);
    setError(null);
    try {
      const { data } = await api.post("/payments/stk", { student_id: student.id, amount: Number(form.amount), phone: form.phone });
      setPayment(data.payment);
      setPractice(data.simulated);
      setStage("waiting");
      timer.current = setTimeout(() => (data.simulated ? finish(data.payment) : check(data.payment, MAX_CHECKS)), data.simulated ? PRACTICE_PAUSE : CHECK_EVERY);
    } catch (problem) {
      setError(errorMessage(problem));
    }
    setSending(false);
  }

  function checkAgain() {
    setStage("waiting");
    check(payment, 3);
  }

  function startAgain() {
    setStage("form");
    setPayment(null);
    setOutcome(null);
  }

  if (stage === "paid") {
    return (
      <div className="card space-y-3 border-emerald-200 bg-emerald-50" role="status">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-600" size={26} />
          <div className="min-w-0">
            <p className="text-lg font-semibold text-emerald-800">Payment received</p>
            <p className="text-sm text-emerald-700">
              {formatKes(payment.amount)} for {student.first_name}. Receipt <span className="font-mono font-semibold">{payment.receipt_number}</span>
              {payment.receipt ? <> · M-Pesa <span className="font-mono font-semibold">{payment.receipt}</span></> : null}.
              {" "}{staff ? "The parent gets the receipt by SMS." : "A copy is on its way by SMS."}
            </p>
            {balance <= 0 && <p className="mt-1 text-sm font-semibold text-emerald-800">Fees are fully paid. Thank you!</p>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={receiptPath(payment)} className="btn-primary"><ReceiptText size={16} /> View receipt</Link>
          {balance > 0 && <button type="button" onClick={startAgain} className="btn-ghost">Make another payment</button>}
        </div>
      </div>
    );
  }

  if (stage === "waiting") {
    const phone = payment.phone.replace(/^254/, "0");
    return (
      <div className="card space-y-4 border-emerald-200 bg-emerald-50" role="status">
        <div className="flex items-start gap-4">
          <Loader2 className="mt-1 shrink-0 animate-spin text-emerald-600" />
          <div className="space-y-1">
            <p className="font-semibold text-emerald-800">{staff ? "Waiting for the parent" : "Check your phone"}</p>
            <p className="text-sm text-emerald-700">
              {practice
                ? `Practice payment of ${formatKes(payment.amount)} for ${phone}. No real prompt is sent and no money moves.`
                : staff
                  ? `An M-Pesa prompt for ${formatKes(payment.amount)} has been sent to ${phone}. Ask the parent to enter their PIN. This updates by itself.`
                  : `An M-Pesa prompt for ${formatKes(payment.amount)} has been sent to ${phone}. Enter your PIN to pay. This page updates by itself.`}
            </p>
          </div>
        </div>
        <Steps staff={staff} />
      </div>
    );
  }

  if (stage === "stopped") {
    const Icon = outcome.icon;
    return (
      <div className={`card space-y-3 ${outcome.waiting ? "border-sky-200 bg-sky-50" : "border-red-200 bg-red-50"}`} role="alert">
        <div className="flex items-start gap-3">
          <Icon className={`mt-0.5 shrink-0 ${outcome.waiting ? "text-sky-700" : "text-red-600"}`} size={24} />
          <div className="min-w-0">
            <p className={`text-lg font-semibold ${outcome.waiting ? "text-sky-900" : "text-red-800"}`}>{outcome.title}</p>
            <p className={`text-sm ${outcome.waiting ? "text-sky-800" : "text-red-700"}`}>{outcome.text}{outcome.safe ? " No money was taken." : ""}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {outcome.waiting && <button type="button" onClick={checkAgain} className="btn-primary"><RefreshCw size={16} /> Check again</button>}
          <button type="button" onClick={startAgain} className={outcome.waiting ? "btn-ghost" : "btn-primary"}>{outcome.waiting ? "Back" : "Try again"}</button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={send} className="card space-y-3">
      <h3 className="flex items-center gap-2 font-semibold text-brand-800"><Smartphone size={18} /> {staff ? "Send an M-Pesa prompt to the parent" : "Pay with M-Pesa"}</h3>
      <p className="text-sm text-brand-500">
        {staff
          ? "For parents at the office with an ordinary phone. They only enter their PIN."
          : "You will get a prompt on your phone to enter your M-Pesa PIN."} Account: <span className="font-mono">{student.admission_number}</span>
      </p>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor={`stk-amount-${student.id}`}>Amount (KES)</label>
          <input id={`stk-amount-${student.id}`} inputMode="numeric" className="input font-mono" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value.replace(/\D/g, "") })} required />
        </div>
        <div>
          <label className="label" htmlFor={`stk-phone-${student.id}`}>M-Pesa number</label>
          <input id={`stk-phone-${student.id}`} inputMode="tel" className="input font-mono" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} required />
        </div>
      </div>
      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}
      <button className="btn w-full bg-emerald-600 py-3 text-white hover:bg-emerald-700" disabled={sending || !form.amount}>
        {sending ? "Sending prompt..." : `${staff ? "Send prompt for" : "Pay"} ${form.amount ? formatKes(form.amount) : ""}`}
      </button>
    </form>
  );
}
