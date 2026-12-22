import AnimatedContent from "./AnimatedContent";

/**
 * Judul section bergaya editorial: kicker mono + judul besar rata kiri + garis tipis.
 * Props lama dipertahankan agar semua section tetap kompatibel (align diabaikan).
 */
const SectionHeader = ({
  titlePrefix,
  titleHighlight,
  description,
  className = "",
  descriptionClassName = "",
  highlightClassName = "text-(--km-accent)",
}) => {
  const kicker = [titlePrefix, titleHighlight].filter(Boolean).join(" ").trim();
  return (
    <AnimatedContent
      distance={30}
      duration={0.6}
      threshold={0.1}
      className={`km-container-wide text-left mb-10 sm:mb-12 md:mb-16 ${className}`}
    >
      <div className="flex items-center gap-4 mb-5" aria-hidden>
        <span className="h-px w-10 bg-(--km-accent)" />
        <span className="km-label">{kicker}</span>
      </div>
      <h2 className="font-heading font-semibold tracking-tight leading-[1.05] text-foreground text-[clamp(2rem,5vw,3.5rem)]">
        {titlePrefix}
        {titleHighlight ? <span className={`ml-2 ${highlightClassName}`}>{titleHighlight}</span> : null}
      </h2>
      {description ? (
        <p className={`mt-5 max-w-2xl text-base md:text-lg leading-relaxed text-foreground/70 ${descriptionClassName}`}>
          {description}
        </p>
      ) : null}
      <div className="mt-8 h-px w-full bg-foreground/10" aria-hidden />
    </AnimatedContent>
  );
};

export default SectionHeader;
