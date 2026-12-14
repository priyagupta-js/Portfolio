// Blog section: NOT shown yet (product phase 2).
// To enable: uncomment <Blog /> in app/page.js and the Blog link in data/site.js.
export default function Blog() {
  return (
    <section className="block" id="blog">
      <div className="wrap">
        <div className="sec-head"><h2>Writing</h2><p>Notes on building and shipping AI products.</p></div>
        <div className="svc-grid">
          <article className="svc"><h3>Post title</h3><p>Short summary of the post.</p></article>
          <article className="svc"><h3>Post title</h3><p>Short summary of the post.</p></article>
          <article className="svc"><h3>Post title</h3><p>Short summary of the post.</p></article>
        </div>
      </div>
    </section>
  );
}
