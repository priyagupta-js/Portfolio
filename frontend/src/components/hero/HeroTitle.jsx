import { Fragment } from "react";

// Headline with the word-by-word "rise" animation (CSS: .hero h1 .w).
// Each word gets --i (its position) so the CSS can delay it by 70ms per word.
// Screen readers read the aria-label once instead of the split words.
export default function HeroTitle({ plain, highlight }) {
  let i = 0;
  const words = (text) =>
    text.trim().split(/\s+/).map((word, k, all) => (
      <Fragment key={k}>
        <span className="w" aria-hidden="true"><span style={{ "--i": i++ }}>{word}</span></span>
        {k < all.length - 1 ? " " : null}
      </Fragment>
    ));

  return (
    <h1 aria-label={`${plain} ${highlight}`}>
      {words(plain)} <span className="ship">{words(highlight)}</span>
    </h1>
  );
}
