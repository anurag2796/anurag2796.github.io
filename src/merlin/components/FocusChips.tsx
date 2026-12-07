import { CONTRIBUTION_CATEGORIES } from "../types";

interface FocusChipsProps {
  selected: string[];
  onChange: (next: string[]) => void;
  disabled?: boolean;
}

export function FocusChips({ selected, onChange, disabled = false }: FocusChipsProps) {
  function toggle(cat: string) {
    if (disabled) return;
    if (selected.includes(cat)) {
      onChange(selected.filter((c) => c !== cat));
    } else {
      onChange([...selected, cat]);
    }
  }

  return (
    <div className="merlin-chip-group" role="group" aria-label="Focus areas">
      {CONTRIBUTION_CATEGORIES.map((cat) => {
        const active = selected.includes(cat);
        return (
          <button
            key={cat}
            type="button"
            className={`merlin-chip${active ? " is-selected" : ""}`}
            aria-pressed={active}
            disabled={disabled}
            onClick={() => toggle(cat)}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
}
