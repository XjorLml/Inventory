import { createElement } from "react";
import { MARK_VIEWBOX, markShapes } from "./mark";

/**
 * Bitbit's flat mark (head, antennae, raindrop). Decorative by default;
 * pass a title when it stands alone and needs a name.
 * mood: happy (default), worried or sad.
 */
export default function BitbitMark({ size = 32, mood = "happy", title, className }) {
  return (
    <svg
      viewBox={MARK_VIEWBOX}
      width={size}
      height={size}
      className={className}
      data-mood={mood}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {markShapes(mood).map(({ tag, attrs }, i) => createElement(tag, { key: i, ...attrs }))}
    </svg>
  );
}
