import { useState } from "react";
import { getSourceLinks, setSourceLinks } from "./sourceLinks";

/** An On/Off switch in the same look as the quote/words switch above the race. */
function OnOffSwitch({ labelledBy, on, onChange }) {
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="mode-group">
      {[
        { value: false, label: "Off" },
        { value: true, label: "On" },
      ].map((option) => {
        const active = on === option.value;
        return (
          <button
            key={option.label}
            type="button"
            role="radio"
            aria-checked={active}
            className={`mode-chip ${active ? "is-active" : ""}`}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/**
 * The Settings section at the bottom of the Stats page. `adminRows` holds the
 * admin-only settings (the AI model picker) and is null for everyone else.
 */
export function Settings({ adminRows = null }) {
  const [sourceLinks, setSourceLinksState] = useState(getSourceLinks);

  return (
    <section className="card settings" aria-labelledby="settings-title">
      <h3 id="settings-title" style={{ marginTop: 0, textAlign: "left" }}>
        Settings
      </h3>
      <div className="setting-row">
        <div className="setting-text">
          <span id="source-links-label" className="stat-label">
            Source links
          </span>
          <span className="setting-hint">
            The AI chat names a book, paper or docs page to read next, linked to
            a web search for it.
          </span>
        </div>
        <OnOffSwitch
          labelledBy="source-links-label"
          on={sourceLinks}
          onChange={(on) => {
            setSourceLinks(on);
            setSourceLinksState(on);
          }}
        />
      </div>
      {adminRows}
    </section>
  );
}
