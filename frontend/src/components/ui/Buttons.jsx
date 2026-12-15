"use client";
// Small link helpers shared by several sections.
import { SITE } from "@/data/site";
import { WORK } from "@/data/projects";
import { useUI } from "@/components/providers/UIProvider";
import Icon from "@/components/ui/Icon";

/** Opens the resume PDF in a new tab. */
export function ResumeLink({ className = "btn btn-primary", icon = "FileText", children, style }) {
  return (
    <a href={SITE.resumeUrl} target="_blank" rel="noopener" className={className} style={style}>
      <Icon name={icon} />
      {children}
    </a>
  );
}

/** Link to #contact that also pre-selects the reason in the contact form. */
export function IntentLink({ intent, className, children }) {
  const { setContactIntent } = useUI();
  return (
    <a href="#contact" className={className} onClick={() => setContactIntent(intent)}>
      {children}
    </a>
  );
}

/**
 * Renders one call-to-action from the data files:
 * { kind: "resume" | "link" | "soon", label, icon, variant, href?, intent? }
 */
export function CtaButton({ cta }) {
  const { toast } = useUI();
  const className = `btn btn-${cta.variant}`;
  const content = (<><Icon name={cta.icon} />{cta.label}</>);

  if (cta.kind === "resume") return <ResumeLink className={className} icon={cta.icon}>{cta.label}</ResumeLink>;
  if (cta.kind === "soon") {
    return (
      <a href="#" className={className} onClick={(e) => { e.preventDefault(); toast(WORK.caseStudyToast); }}>
        {content}
      </a>
    );
  }
  if (cta.intent) return <IntentLink intent={cta.intent} className={className}>{content}</IntentLink>;

  const external = cta.href?.startsWith("http");
  return (
    <a href={cta.href} className={className} {...(external ? { target: "_blank", rel: "noopener" } : {})}>
      {content}
    </a>
  );
}
