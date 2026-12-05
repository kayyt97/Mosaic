import type { CSSProperties, ReactNode } from "react";
import {
  overlayTint,
  readingFonts,
  resolveReadingSurface,
  type ReadingSettings,
} from "../data/reading";

type Props = {
  settings: ReadingSettings;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  labelledBy?: string;
  label?: string;
};

export function ReadingSurface({
  settings,
  children,
  className,
  style,
  labelledBy,
  label,
}: Props) {
  const surface = resolveReadingSurface(settings);
  const fontFamily =
    readingFonts.find((font) => font.id === settings.font)?.family ?? "serif";
  const tint = overlayTint(settings.overlay);

  return (
    <article
      className={`reader-stage${className ? ` ${className}` : ""}`}
      aria-labelledby={labelledBy}
      aria-label={label}
      style={{
        background: surface.background,
        color: surface.color,
        fontFamily,
        fontSize: `${settings.size}px`,
        lineHeight: settings.lineHeight,
        letterSpacing: `${settings.letterSpacing}em`,
        wordSpacing: `${settings.wordSpacing}em`,
        maxWidth: `${settings.maxWidth}ch`,
        marginInline: "auto",
        width: "100%",
        ...style,
      }}
    >
      {tint && <span className="reader-tint" style={{ background: tint }} aria-hidden="true" />}
      {children}
    </article>
  );
}
