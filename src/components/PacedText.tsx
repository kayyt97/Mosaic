import { useEffect, useMemo, useState } from "react";

type Token = {
  text: string;
  word: boolean;
  index: number;
};

function tokenize(paragraphs: string[]): { rows: Token[][]; count: number } {
  let count = 0;
  const rows = paragraphs.map((paragraph) =>
    paragraph.split(/(\s+)/).map((text) => {
      const word = text.trim().length > 0;
      const token: Token = { text, word, index: word ? count : -1 };
      if (word) count += 1;
      return token;
    }),
  );
  return { rows, count };
}

type Props = {
  title: string;
  paragraphs: string[];
  paceWpm: number;
  playing: boolean;
};

export function PacedText({ title, paragraphs, paceWpm, playing }: Props) {
  const { rows, count } = useMemo(() => tokenize(paragraphs), [paragraphs]);
  const [wordIndex, setWordIndex] = useState(0);
  const active = playing && paceWpm >= 40 && count > 0;

  useEffect(() => {
    if (!active) return;
    const ms = Math.max(80, Math.round(60000 / paceWpm));
    const id = window.setTimeout(() => {
      setWordIndex((current) => (current + 1) % count);
    }, ms);
    return () => window.clearTimeout(id);
  }, [active, paceWpm, wordIndex, count]);

  return (
    <>
      <h2 className="paced-title">{title}</h2>
      {rows.map((tokens, rowIndex) => (
        <p key={rowIndex}>
          {tokens.map((token, tokenIndex) =>
            token.word ? (
              <span
                key={`${rowIndex}-${tokenIndex}`}
                className={active && token.index === wordIndex ? "pace-word is-current" : undefined}
              >
                {token.text}
              </span>
            ) : (
              <span key={`${rowIndex}-${tokenIndex}`}>{token.text}</span>
            ),
          )}
        </p>
      ))}
    </>
  );
}
