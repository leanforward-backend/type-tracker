import { useState } from "react";
import { AI_CHOICES, findAiChoice } from "../../../convex/aiModels";
import { getPickedAiChoiceId, setAiChoice } from "./geminiClient";

const OPTIONS = [
  { id: "gemini", label: "Gemini" },
  { id: "any", label: "Any" },
];

/**
 * Admin-only (a row in the Stats page's Settings section): where the AI analysis and the rest of
 * the AI chat get their answers in this browser. Gemini calls Google directly;
 * Any tries the OpenRouter models first and falls back to Gemini. Until a side
 * is picked it follows the deployment's AI_DEFAULT_CHOICE (see
 * convex/aiConfig.ts), which is what everyone else gets. Quote refills always
 * use that default.
 */
export function AiModelPicker({ defaultChoiceId }) {
  const [picked, setPicked] = useState(getPickedAiChoiceId);
  const fallback = findAiChoice(defaultChoiceId) ?? AI_CHOICES[0];
  const active = findAiChoice(picked) ?? fallback;
  const activeSide = active.provider === "gemini" ? "gemini" : "any";

  return (
    <div className="setting-row">
      <span id="ai-source-label" className="stat-label">
        AI analysis
      </span>
      {/* The same look as the quote/words switch above the race. */}
      <div role="radiogroup" aria-labelledby="ai-source-label" className="mode-group">
        {OPTIONS.map((option) => {
          const on = activeSide === option.id;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={on}
              className={`mode-chip ${on ? "is-active" : ""}`}
              onClick={() => {
                setAiChoice(option.id);
                setPicked(option.id);
              }}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
