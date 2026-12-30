"use client";
import { useCallback, useEffect, useState } from "react";

export function useLoad<T>(fn: () => Promise<T>) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");
  const reload = useCallback(
    () =>
      fn().then(
        (d) => {
          setData(d);
          setError("");
        },
        (e) => setError(e.message),
      ),
    [fn],
  );
  useEffect(() => {
    reload();
  }, [reload]);
  return { data, error, reload };
}

export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, run };
}

export const Button = (p: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button {...p} className={`btn ${p.className ?? ""}`} />
);
export const Field = ({
  label,
  ...p
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) => (
  <label className="block text-sm font-medium">
    {label}
    <input required {...p} className="input" />
  </label>
);
export const Alert = ({ children }: { children: string }) =>
  children ? (
    <p role="alert" className="text-sm text-red-700">
      {children}
    </p>
  ) : null;

export const Score = ({ value }: { value: number }) => (
  <div
    aria-label={`Score ${value} of 100`}
    className="grid size-24 shrink-0 place-items-center rounded-full"
    style={{
      background: `conic-gradient(${value >= 80 ? "#0f8a6c" : value >= 50 ? "#c58400" : "#c2362b"} ${value}%, #dde3ee 0)`,
    }}
  >
    <span className="grid size-18 place-items-center rounded-full bg-white text-2xl font-bold">
      {value}
    </span>
  </div>
);
