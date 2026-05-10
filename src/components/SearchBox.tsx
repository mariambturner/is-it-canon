import { Search } from "lucide-react";

export function SearchBox({
  value,
  onChange,
  placeholder = "Search the archive",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="field" style={{ minWidth: 240 }}>
      <span className="sr-only">Search</span>
      <span style={{ position: "relative" }}>
        <Search size={16} style={{ position: "absolute", left: 10, top: 12, color: "var(--color-muted)" }} />
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          style={{ paddingLeft: 34 }}
        />
      </span>
    </label>
  );
}

