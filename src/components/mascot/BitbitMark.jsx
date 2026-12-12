import { createElement } from "react";
import { MARK_SHAPES, MARK_VIEWBOX } from "./mark";

/**
 * Bitbit's flat mark (head, antennae, raindrop). Decorative by default;
 * pass a title when it stands alone and needs a name.
 */
export default function BitbitMark({ size = 32, title, className }) {
  return (
    <svg
      viewBox={MARK_VIEWBOX}
      width={size}
      height={size}
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {MARK_SHAPES.map(({ tag, attrs }, i) => createElement(tag, { key: i, ...attrs }))}
    </svg>
  );
}
