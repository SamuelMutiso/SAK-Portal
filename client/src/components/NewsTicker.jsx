import { BellRing, BookOpen, Bus, CalendarDays, ClipboardCheck, GraduationCap, Trophy, Wallet } from "lucide-react";

const ITEMS = [
  { icon: Bus, text: "Bus pick-up and drop-off by SMS" },
  { icon: ClipboardCheck, text: "Register marked every morning" },
  { icon: GraduationCap, text: "CBC report cards for every term" },
  { icon: Wallet, text: "Pay fees with M-Pesa" },
  { icon: BookOpen, text: "Homework and learning materials" },
  { icon: Trophy, text: "Clubs and activities" },
  { icon: CalendarDays, text: "School calendar" },
  { icon: BellRing, text: "Notices straight to your phone" },
];

function Row({ hidden = false }) {
  return (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {ITEMS.map(({ icon: Icon, text }) => (
        <li key={text} className="flex items-center gap-2 whitespace-nowrap px-6 text-sm font-semibold text-brand-900">
          <Icon size={16} /> {text}
        </li>
      ))}
    </ul>
  );
}

export default function NewsTicker() {
  return (
    <section className="ticker overflow-hidden bg-gold-500 py-3" aria-label="What the portal does">
      <div className="ticker-track flex w-max">
        <Row />
        <Row hidden />
      </div>
    </section>
  );
}
