// Renders a lucide icon by name, so data files can say icon: "MapPin".
// Only the icons listed here end up in the bundle; add a name here when a
// data file needs a new one. Browse names at https://lucide.dev/icons
import {
  AppWindow, BookOpen, Bot, Briefcase, Download, Building2, Cloud, CodeXml, ExternalLink, FileText,
  Github, Globe, GraduationCap, Hammer, Languages, Laptop, ListChecks, Mail, MapPin,
  MessageSquareText, MonitorSmartphone, PanelsTopLeft, PenTool, RefreshCw, Rocket,
  SearchCheck, Send, Server, ShieldCheck, Sparkles, Target, Users, Workflow,
} from "lucide-react";

const ICONS = {
  AppWindow, BookOpen, Bot, Briefcase, Download, Building2, Cloud, CodeXml, ExternalLink, FileText,
  Github, Globe, GraduationCap, Hammer, Languages, Laptop, ListChecks, Mail, MapPin,
  MessageSquareText, MonitorSmartphone, PanelsTopLeft, PenTool, RefreshCw, Rocket,
  SearchCheck, Send, Server, ShieldCheck, Sparkles, Target, Users, Workflow,
};

export default function Icon({ name, ...props }) {
  const Component = ICONS[name];
  if (!Component) {
    if (process.env.NODE_ENV !== "production") console.warn(`Icon "${name}" is not registered in Icon.jsx`);
    return null;
  }
  return <Component aria-hidden="true" {...props} />;
}
