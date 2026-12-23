import Link from "next/link";

type Props = {
  href: string;
  label: string;
  /** undefined while loading */
  value: number | undefined;
  /** Shown in the error colour on desktop (used for Dead Links). */
  danger?: boolean;
};

export function StatCard({ href, label, value, danger = false }: Props) {
  return (
    <Link
      href={href}
      className="group flex flex-col rounded-xl bg-surface-container-low p-4 shadow-sm transition-all duration-150 hover:bg-surface-container active:scale-[0.98] md:block md:rounded-lg md:p-5 md:shadow-none md:active:scale-100"
    >
      <span
        className={`mb-1.5 font-display-mobile text-display-mobile font-semibold leading-none text-on-surface transition-colors md:mb-0 md:font-display md:text-display ${
          danger ? "md:text-error" : "md:group-hover:text-primary"
        }`}
      >
        {value === undefined ? <span className="text-on-surface-variant/40">–</span> : value}
      </span>
      <span className="font-label-meta text-label-meta text-on-surface-variant md:mt-1 md:block md:font-body-sm md:text-body-sm">
        {label}
      </span>
    </Link>
  );
}
