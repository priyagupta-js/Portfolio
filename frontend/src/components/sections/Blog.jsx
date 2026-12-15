// Blog section: NOT shown yet (product phase 2).
// To enable: uncomment <Blog /> in app/page.js and add the Blog link to nav.links in data/content.json.
import { BLOG } from "@/data/site";

export default function Blog() {
  return (
    <section className="block" id="blog">
      <div className="wrap">
        <div className="sec-head"><h2>{BLOG.heading}</h2><p>{BLOG.intro}</p></div>
        <div className="svc-grid">
          {BLOG.posts.map((p, i) => (
            <article key={i} className="svc"><h3>{p.title}</h3><p>{p.summary}</p></article>
          ))}
        </div>
      </div>
    </section>
  );
}
