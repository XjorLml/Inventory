"use client";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/**
 * A link to a section on the same page (href="#id") that glides there
 * instead of jumping, then moves keyboard focus to it, so screen readers
 * carry on from there too. It jumps for people who ask for reduced motion,
 * and stays a plain #id link without JavaScript or for a new-tab click.
 *
 * Give the target tabIndex={-1} so it can take focus.
 */
export default function ScrollLink({ href, onClick, children, ...props }) {
  const handleClick = (event) => {
    onClick?.(event);
    const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (event.defaultPrevented || event.button !== 0 || modified) return;

    const target = document.getElementById(href.slice(1));
    if (!target) return;
    event.preventDefault();

    const reduce = window.matchMedia(REDUCED_MOTION).matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    // Keep the address and Back button as the plain link would
    if (window.location.hash !== href) window.history.pushState(null, "", href);
    target.focus({ preventScroll: true });
  };

  return (
    <a href={href} onClick={handleClick} {...props}>
      {children}
    </a>
  );
}
