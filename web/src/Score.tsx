// A score as the report shows it, and as the first page previews it: "3 of 4" in words, with four
// steps beside it, the scored ones filled. The steps only repeat the words, so screen readers
// skip them.

export const MAX_SCORE = 4

export default function Score({ score }: { score: number }) {
  return (
    <p className="score">
      <span className="score-value">{score}</span>
      <span className="score-of"> of {MAX_SCORE}</span>
      <span className="meter" aria-hidden="true">
        {Array.from({ length: MAX_SCORE }, (_, i) => (
          <span key={i} className="meter-step" data-filled={i < score} />
        ))}
      </span>
    </p>
  )
}
