import './PianoHeading.css';

export function PianoHeading({ text }) {
  const chars = Array.from(text);

  return (
    <h2 className="piano-heading" tabIndex={0} aria-label={text}>
      {chars.map((char, index) => (
        <span
          key={`${char}-${index}`}
          className={`piano-heading__char ${char === ' ' ? 'piano-heading__char--space' : ''}`.trim()}
          style={{ '--char-index': index }}
          aria-hidden="true"
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </h2>
  );
}
