// A brand logo from simple-icons, drawn in the current text colour with a CSS
// mask (same technique as the prototype, so logos follow light/dark theme).
// slug: file name on https://simpleicons.org, e.g. "nextdotjs".
const CDN = "https://cdn.jsdelivr.net/npm/simple-icons@14/icons";

export default function SimpleIcon({ slug, title }) {
  return (
    <span className="si" title={title}>
      <i style={{ "--u": `url(${CDN}/${slug}.svg)` }} />
    </span>
  );
}
