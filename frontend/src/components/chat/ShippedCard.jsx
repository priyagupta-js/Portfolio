// "Recently shipped" card. CSS only shows it while the chat is not docked
// (.hero-right[data-chat="away"] .shipped).
import { MessageCircle } from "lucide-react";
import { SHIPPED, SHIPPED_CARD } from "@/data/hero";
import Icon from "@/components/ui/Icon";

export default function ShippedCard({ onOpenChat }) {
  return (
    <div className="shipped">
      <h3>{SHIPPED_CARD.heading}</h3>
      <p>{SHIPPED_CARD.text}</p>
      {SHIPPED.map((item) => (
        <a
          key={item.name}
          className="ship-row"
          href={item.href}
          {...(item.external ? { target: "_blank", rel: "noopener" } : {})}
        >
          <span className="ic"><Icon name={item.icon} /></span>
          <span><strong>{item.name}</strong><small>{item.desc}</small></span>
          <span className={item.tone === "wip" ? "live wip" : "live"}>{item.status}</span>
        </a>
      ))}
      <button className="btn btn-ghost reopen" onClick={onOpenChat}>
        <MessageCircle aria-hidden="true" />{SHIPPED_CARD.reopenButton}
      </button>
    </div>
  );
}
