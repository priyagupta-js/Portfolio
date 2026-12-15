"use client";
// Contact: email/LinkedIn/GitHub on the left, message form on the right.
// The form checks the fields like the prototype, then sends through Web3Forms
// (the same service the current site uses). The access key is public by design
// and comes from NEXT_PUBLIC_WEB3FORMS_KEY (frontend/.env.local, GitHub Actions variable).
import { Fragment, useRef, useState } from "react";
import { Copy, ExternalLink, Github, Linkedin, Mail, Send } from "lucide-react";
import { CONTACT, validateContact } from "@/data/contact";
import { SITE } from "@/data/site";
import { useUI } from "@/components/providers/UIProvider";

const WEB3FORMS_URL = "https://api.web3forms.com/submit";
const EMPTY = { name: "", email: "", message: "", website: "" };

export default function Contact() {
  const { toast, contactIntent, setContactIntent } = useUI();
  const [fields, setFields] = useState(EMPTY);
  const [invalid, setInvalid] = useState({}); // { name: true } → show that error
  const [sending, setSending] = useState(false);
  const refs = { name: useRef(null), email: useRef(null), message: useRef(null) };

  const update = (e) => setFields((f) => ({ ...f, [e.target.name]: e.target.value }));

  const copyEmail = async () => {
    try { await navigator.clipboard.writeText(SITE.email); } catch {}
    toast(CONTACT.reach.copiedToast);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (fields.website) return; // hidden "honeypot" field: only bots fill it

    const ok = validateContact(fields);
    const bad = Object.keys(ok).filter((k) => !ok[k]);
    setInvalid(Object.fromEntries(bad.map((k) => [k, true])));
    if (bad.length) { refs[bad[0]].current.focus(); return; }

    const key = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
    if (!key) { toast(CONTACT.notConfigured); return; }

    const intentLabel = CONTACT.intents.find((i) => i.value === contactIntent)?.label;
    setSending(true);
    try {
      const res = await fetch(WEB3FORMS_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: key,
          subject: `${CONTACT.form.subjectPrefix}${intentLabel}`,
          from_name: fields.name,
          name: fields.name,
          email: fields.email,
          intent: intentLabel,
          message: fields.message,
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      setFields(EMPTY);
      setContactIntent("role");
      toast(CONTACT.success);
    } catch {
      toast(CONTACT.failure);
    } finally {
      setSending(false);
    }
  };

  const field = (name) => `field${invalid[name] ? " invalid" : ""}`;

  return (
    <section className="block" id="contact">
      <div className="wrap">
        <div className="contact rv">
          <div>
            <h2>{CONTACT.heading}</h2>
            <p className="contact-lede">{CONTACT.lede}</p>
            <div className="reach">
              <button type="button" onClick={copyEmail}>
                <Mail aria-hidden="true" />{SITE.email}
                <span className="end"><Copy aria-hidden="true" />{CONTACT.reach.copyButton}</span>
              </button>
              <a href={SITE.linkedin} target="_blank" rel="noopener">
                <Linkedin aria-hidden="true" />{CONTACT.reach.linkedin}<span className="end"><ExternalLink aria-hidden="true" /></span>
              </a>
              <a href={SITE.github} target="_blank" rel="noopener">
                <Github aria-hidden="true" />{CONTACT.reach.github}<span className="end"><ExternalLink aria-hidden="true" /></span>
              </a>
            </div>
          </div>

          <form className="cf" onSubmit={onSubmit} noValidate>
            <fieldset style={{ border: 0, padding: 0, margin: 0 }} className="field">
              <legend style={{ marginBottom: 7 }}>{CONTACT.form.intentLegend}</legend>
              <div className="intent">
                {CONTACT.intents.map((it, i) => (
                  <Fragment key={it.value}>
                    <input
                      type="radio" name="intent" id={`i${i + 1}`} value={it.value}
                      checked={contactIntent === it.value}
                      onChange={() => setContactIntent(it.value)}
                    />
                    <label htmlFor={`i${i + 1}`}>{it.label}</label>
                  </Fragment>
                ))}
              </div>
            </fieldset>

            <div className="two">
              <div className={field("name")}>
                <label htmlFor="fn">{CONTACT.form.name}</label>
                <input id="fn" name="name" autoComplete="name" ref={refs.name}
                  value={fields.name} onChange={update} aria-invalid={!!invalid.name} />
                <span className="err">{CONTACT.errors.name}</span>
              </div>
              <div className={field("email")}>
                <label htmlFor="fe">{CONTACT.form.email}</label>
                <input id="fe" name="email" type="email" autoComplete="email" ref={refs.email}
                  value={fields.email} onChange={update} aria-invalid={!!invalid.email} />
                <span className="err">{CONTACT.errors.email}</span>
              </div>
            </div>
            <div className={field("message")}>
              <label htmlFor="fm">{CONTACT.form.message}</label>
              <textarea id="fm" name="message" rows={5} placeholder={CONTACT.form.messagePlaceholder} ref={refs.message}
                value={fields.message} onChange={update} aria-invalid={!!invalid.message} />
              <span className="err">{CONTACT.errors.message}</span>
            </div>
            <input type="text" name="website" tabIndex={-1} autoComplete="off" className="sr" aria-hidden="true"
              value={fields.website} onChange={update} />
            <button className="btn btn-primary" style={{ justifySelf: "start" }} disabled={sending}>
              <Send aria-hidden="true" /><span>{sending ? CONTACT.form.sending : CONTACT.form.submit}</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
