import type { IconProps } from "./Icon";

/** Heart-rate pulse line. Stroke-based, so it is drawn separately from the fill icons. */
export function VitalSignsIcon({ size = 24, ...rest }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      <path d="M3 12h4l2.5-6 4 12 2.5-6H21" />
    </svg>
  );
}
