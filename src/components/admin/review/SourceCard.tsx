import { LinkIcon, OpenInNewIcon, TerminalIcon } from "../../icons";

type Props = {
  link: string;
  description: string;
  onDescriptionChange: (v: string) => void;
  error?: string;
};

function isHttp(url: string) {
  try {
    const p = new URL(url).protocol;
    return p === "http:" || p === "https:";
  } catch {
    return false;
  }
}

export function SourceCard({ link, description, onDescriptionChange, error }: Props) {
  const safe = isHttp(link);
  return (
    <section className="space-y-6 rounded-xl bg-surface-container-low p-4 md:p-6">
      <div className="flex items-center gap-2">
        <TerminalIcon size={20} className="text-primary" />
        <h2 className="font-headline-md text-headline-md text-on-surface">Source &amp; Overview</h2>
      </div>

      <div className="space-y-2">
        <span className="font-label-meta text-label-meta text-on-surface-variant uppercase">Original Writeup URL</span>
        <div className="flex flex-col gap-3 rounded-lg bg-surface-container p-3 sm:flex-row sm:items-center">
          <LinkIcon size={18} className="hidden shrink-0 text-on-surface-variant sm:block" />
          {safe ? (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="min-w-0 flex-1 truncate font-code text-body-sm text-primary hover:underline"
            >
              {link}
            </a>
          ) : (
            <span className="min-w-0 flex-1 truncate font-code text-body-sm text-on-surface-variant">{link}</span>
          )}
          {safe && (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-surface-container-high px-3 py-2 font-label-meta text-label-meta text-on-surface hover:bg-surface-container-highest"
            >
              Visit original <OpenInNewIcon size={14} />
            </a>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="abstract" className="font-label-meta text-label-meta text-on-surface-variant uppercase">
          Indexed Abstract Text
        </label>
        <textarea
          id="abstract"
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          rows={8}
          className="w-full resize-y rounded-lg bg-surface-container p-3 font-body-md text-body-md text-on-surface outline-none focus:ring-1 focus:ring-primary"
        />
        <p className="font-body-sm text-body-sm text-on-surface-variant">
          Plain text description. Admins may adjust grammar or truncate boilerplate before publishing.
        </p>
        {error && <p className="font-body-sm text-body-sm text-error">{error}</p>}
      </div>
    </section>
  );
}
