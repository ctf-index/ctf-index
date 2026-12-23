import type { SVGProps } from "react";

export type IconProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  /** Pixel size (or any CSS size). Default 24. */
  size?: number | string;
};

type BaseProps = IconProps & { path: string };

/** Shared SVG wrapper. Colour comes from `currentColor`, so use text-* classes. */
export function Icon({ path, size = 24, ...rest }: BaseProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      <path d={path} />
    </svg>
  );
}
