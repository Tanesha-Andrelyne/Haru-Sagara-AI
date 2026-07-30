import { useEffect, useState } from "react";

const START_BALANCE = 48210;
const STORAGE_KEY = "haru-ledger-balance";

// Parse money transfers (e.g. "transferred 10000 yen", "(transferred 10,000 yen)", "sent ¥5000", "here is 2000 yen")
function parseMoneyTransfer(text) {
  if (!text) return null;

  // Match transfer verbs or actions (including parenthesized ones like (transferred 10000 yen))
  const transferVerb = /\b(?:transfer(?:red)?|sent|send|give|given|donat(?:e|ed)|here'?s?|here\s+is)\b/i;
  if (!transferVerb.test(text)) return null;

  // Find amount attached (e.g., ¥10,000 or 10,000 yen or 10000 JPY or ¥10000)
  const amountMatch = text.match(/(?:¥\s?([\d,]+)|([\d,]+)\s?(?:yen|jpy|¥)?)/i);
  if (amountMatch) {
    const raw = amountMatch[1] || amountMatch[2];
    const val = Number(raw.replace(/,/g, ""));
    if (Number.isFinite(val) && val > 0) return val;
  }
  return null;
}

// Parse explicit costs/payments mentioned in chat (e.g. "paid 5000 yen", "cost 3000 yen", "spent 1500 yen", "bill was 4000 yen")
function parseCostPayment(text) {
  if (!text) return null;

  // Match explicit cost / payment verbs
  const costVerb = /\b(?:pay|paid|cost|costs|spent|spend|bill|bought|buy|repair(?:ed)?|fee|expense)\b/i;
  if (!costVerb.test(text)) return null;

  // Find amount attached
  const amountMatch = text.match(/(?:¥\s?([\d,]+)|([\d,]+)\s?(?:yen|jpy|¥)?)/i);
  if (amountMatch) {
    const raw = amountMatch[1] || amountMatch[2];
    const val = Number(raw.replace(/,/g, ""));
    if (Number.isFinite(val) && val > 0) return val;
  }
  return null;
}

export default function LedgerWidget({ lastTurn }) {
  const [balance, setBalance] = useState(() => {
    const saved = Number(localStorage.getItem(STORAGE_KEY));
    return Number.isFinite(saved) && saved !== 0 ? saved : START_BALANCE;
  });
  const [note, setNote] = useState(null);

  useEffect(() => {
    if (!lastTurn) return;
    const { userMessage, reply } = lastTurn;

    // 1. Check if user transferred money to Haru
    const transferVal = parseMoneyTransfer(userMessage);
    if (transferVal) {
      setBalance((b) => {
        const next = b + transferVal;
        localStorage.setItem(STORAGE_KEY, String(next));
        return next;
      });
      setNote(`+¥${transferVal.toLocaleString()} · Transferred to Haru`);
      const t = setTimeout(() => setNote(null), 5000);
      return () => clearTimeout(t);
    }

    // 2. Check if an explicit cost/payment amount was mentioned (in userMessage or Haru's reply)
    const costVal = parseCostPayment(userMessage) || parseCostPayment(reply);
    if (costVal) {
      setBalance((b) => {
        const next = b - costVal;
        localStorage.setItem(STORAGE_KEY, String(next));
        return next;
      });
      setNote(`-¥${costVal.toLocaleString()} · Expense paid`);
      const t = setTimeout(() => setNote(null), 5000);
      return () => clearTimeout(t);
    }

    // Casual budget talk without a transfer or specific cost figure will NOT alter balance.
  }, [lastTurn]);

  return (
    <div className="ledger">
      <span className="eyebrow">Jabberwock House Ledger</span>
      <strong className={balance < 0 ? "negative" : ""}>¥{balance.toLocaleString()}</strong>
      {note && <em className="ledger-note">{note}</em>}
      {!note && <em className="ledger-hint">Connects to chat transfers & expense costs</em>}
    </div>
  );
}
