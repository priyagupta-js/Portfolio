"use client";
// Shared UI state for the whole page:
//  - toast(message): the small pill message at the bottom of the screen
//  - contactIntent / setContactIntent: which option is selected in the contact
//    form ("role", "project", "other"). Buttons like "Start a project" set it
//    before scrolling to #contact, same as data-intent in the prototype.
import { createContext, useCallback, useContext, useRef, useState } from "react";
import { CheckCircle2 } from "lucide-react";

const UIContext = createContext(null);

export function UIProvider({ children }) {
  const [toastMsg, setToastMsg] = useState("");
  const [toastVisible, setToastVisible] = useState(false);
  const [contactIntent, setContactIntent] = useState("role");
  const timer = useRef(null);

  const toast = useCallback((msg) => {
    setToastMsg(msg);
    setToastVisible(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToastVisible(false), 2800);
  }, []);

  return (
    <UIContext.Provider value={{ toast, contactIntent, setContactIntent }}>
      {children}
      <div className={`toast${toastVisible ? " show" : ""}`} role="status">
        <CheckCircle2 aria-hidden="true" />
        <span>{toastMsg}</span>
      </div>
    </UIContext.Provider>
  );
}

export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error("useUI must be used inside <UIProvider>");
  return ctx;
}
