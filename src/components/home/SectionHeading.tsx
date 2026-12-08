import React from "react";

interface SectionHeadingProps {
  /** Small label above the title, framed by short lines. */
  eyebrow: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  /** id for the h2, so the section can use aria-labelledby. */
  id: string;
  align?: "center" | "start";
  /** Light text for dark-green bands. */
  tone?: "default" | "onDark";
  className?: string;
}

/** "── Label ──" eyebrow, h2 and optional subtitle, shared by every homepage section. */
export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  id,
  align = "center",
  tone = "default",
  className = "",
}: SectionHeadingProps) {
  const center = align === "center";
  const onDark = tone === "onDark";
  return (
    <div className={`${center ? "mx-auto max-w-2xl text-center" : "max-w-xl"} ${className}`}>
      <p
        className={`flex items-center gap-3 text-sm font-semibold ${center ? "justify-center" : ""} ${
          onDark ? "text-ks-accent" : "text-ks-secondary dark:text-ks-glow"
        }`}
      >
        <span aria-hidden="true" className="h-px w-8 bg-current opacity-70" />
        {eyebrow}
        {center && <span aria-hidden="true" className="h-px w-8 bg-current opacity-70" />}
      </p>
      <h2
        id={id}
        className={`mt-3 font-heading text-[1.75rem] leading-[1.15] sm:text-[2.25rem] lg:text-[2.5rem] font-extrabold tracking-[-0.02em] ${
          onDark ? "text-white dark:text-white" : "text-ks-ink dark:text-ks-nightText"
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p className={`mt-3 text-base sm:text-[17px] leading-relaxed ${onDark ? "text-white/80" : "text-ks-muted dark:text-ks-nightMuted"}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
