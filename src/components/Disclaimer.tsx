type Props = {
  compact?: boolean;
};

export function Disclaimer({ compact = false }: Props) {
  return (
    <aside className="disclaimer" role="note">
      <span aria-hidden="true">ⓘ</span>
      <p style={{ margin: 0 }}>
        <strong>Informational only.</strong>{" "}
        {compact
          ? "Mosaic is not an IQ test, medical device, or diagnostic tool."
          : "Mosaic helps you notice preferences and try approaches. It is not an IQ test, medical device, or diagnostic tool, and it cannot assess learning differences, ADHD, dyslexia, or any condition."}
      </p>
    </aside>
  );
}
