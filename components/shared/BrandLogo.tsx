import Image from "next/image";
import { LocaleLink as Link } from "@/components/shared/LocaleLink";
import { BRAND } from "@/lib/config/brand";
import { cn } from "@/lib/utils";

const SIZES = {
  sm: "size-10",
  md: "size-12 sm:size-14",
} as const;

type BrandLogoProps = {
  size?: keyof typeof SIZES;
  /** Render as a home link (default) or as a plain image. */
  href?: string | null;
  className?: string;
  priority?: boolean;
};

/**
 * The single SynQ logo used across every header, loader and footer: the mark alone, in every language.
 * Its name is carried by the link's label and the picture's alt text.
 */
export function BrandLogo({ size = "md", href = "/", className, priority = true }: BrandLogoProps) {
  const content = (
    <Image
      src="/assets/logo-512.png"
      // The home link carries its own aria-label; the alt still names the logo for crawlers and image search.
      alt={`${BRAND.name} logo`}
      aria-hidden={href ? true : undefined}
      width={512}
      height={384}
      priority={priority}
      // `cover` trims the air the file has on either side of the mark.
      className={cn("shrink-0 select-none object-cover", SIZES[size])}
    />
  );

  if (!href) return <span className={cn("inline-flex shrink-0 items-center", className)}>{content}</span>;

  return (
    <Link
      href={href}
      aria-label={`${BRAND.name} — home`}
      className={cn(
        "inline-flex shrink-0 items-center rounded-xl transition-opacity duration-200 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-500",
        className,
      )}
    >
      {content}
    </Link>
  );
}
