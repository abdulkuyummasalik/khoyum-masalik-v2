import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

const variants = {
  acc: "bg-signal text-ink hover:brightness-110",
  paper: "bg-paper text-ink hover:bg-paper-2",
  ink: "bg-ink text-paper hover:bg-ink-2",
  "ghost-d": "border border-paper/25 text-paper hover:border-paper",
  "ghost-l": "border border-ink/30 text-ink hover:border-ink",
} as const;

type Props = {
  variant?: keyof typeof variants;
  large?: boolean;
  arrow?: boolean;
  children: ReactNode;
  className?: string;
} & (
  | ({ href: string } & Omit<ComponentProps<typeof Link>, "href" | "className" | "children">)
  | ({ href?: undefined } & Omit<ComponentProps<"button">, "className" | "children">)
);

/** Tombol pill 48px (52px untuk `large`), target sentuh ≥ 44px. Label teks bergulir saat hover (.km-roll) dan panah bergeser (.km-arrow). */
export function Button({ variant = "acc", large, arrow = true, children, className = "", ...rest }: Props) {
  const cls = `km-btn inline-flex items-center justify-center gap-2 rounded-full px-7 font-semibold transition
    ${large ? "h-[52px] text-base" : "h-12 text-[15px]"} ${variants[variant]} ${className}`;
  const content = (
    <>
      {typeof children === "string" ? (
        <span className="km-roll" data-label={children}>
          <span>{children}</span>
        </span>
      ) : (
        children
      )}
      {arrow && <span aria-hidden className="km-arrow">→</span>}
    </>
  );
  if ("href" in rest && rest.href !== undefined) {
    const { href, ...linkProps } = rest as { href: string } & Record<string, unknown>;
    return (
      <Link href={href} className={cls} {...linkProps}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" className={cls} {...(rest as ComponentProps<"button">)}>
      {content}
    </button>
  );
}
