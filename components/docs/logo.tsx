import { cn } from "@/registry/dxbh-ui/lib/utils";

/** Geometric "d" mark used in the header. Favicon lives at app/icon.svg. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={cn("size-5 shrink-0", className)}
    >
      <rect width="32" height="32" rx="8" className="fill-foreground" />
      <rect x="9" y="7" width="3.25" height="18" rx="0.5" className="fill-background" />
      <path
        fillRule="evenodd"
        className="fill-background"
        d="M12.25 7H16c5.247 0 9 3.582 9 9s-3.753 9-9 9h-3.75V7Zm3.25 3.25V21.75H16c3.314 0 5.75-2.574 5.75-5.75S19.314 10.25 16 10.25h-.5Z"
      />
    </svg>
  );
}
