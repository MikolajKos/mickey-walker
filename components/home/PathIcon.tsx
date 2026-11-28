import type { PathId } from "@/lib/paths";

type PathIconProps = {
  id: PathId;
  className?: string;
};

// Minimalistyczne ikonki obok napisów w hero: oko, </> i nuta.
export function PathIcon({ id, className }: PathIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {id === "experience" && (
        <>
          <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" />
          <circle cx="12" cy="12" r="3" />
        </>
      )}
      {id === "expand" && (
        <>
          <path d="M8 7l-5 5 5 5" />
          <path d="M16 7l5 5-5 5" />
          <path d="M14 4l-4 16" />
        </>
      )}
      {id === "express" && (
        <>
          <circle cx="8.5" cy="17.5" r="3.5" />
          <path d="M12 17.5V3c1.5 2 4.5 3 6 6" />
        </>
      )}
    </svg>
  );
}
