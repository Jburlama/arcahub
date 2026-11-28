"use client";

import { useRef, useState } from "react";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

/**
 * Tag field. `tags` controls where added tags show:
 * "inside" the input box, "below" it, or "none" (rendered elsewhere).
 */
export function TagInput({
  value,
  onChange,
  placeholder,
  id,
  tags = "inside",
}: {
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  id?: string;
  tags?: "inside" | "below" | "none";
}) {
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function add() {
    const tag = draft.trim().replace(/,$/, "");
    if (tag && !value.some((v) => v.toLowerCase() === tag.toLowerCase())) {
      onChange([...value, tag]);
    }
    setDraft("");
  }

  const tagList = value.map((t) => (
    <Badge key={t} variant="secondary" className="gap-1">
      {t}
      <button
        type="button"
        aria-label={`Remover ${t}`}
        onClick={(e) => {
          e.stopPropagation();
          onChange(value.filter((v) => v !== t));
        }}
      >
        <X className="size-3" />
      </button>
    </Badge>
  ));

  if (tags !== "inside") {
    return (
      <div className="flex flex-col gap-2">
        <Input
          id={id}
          value={draft}
          placeholder={placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              add();
            }
          }}
          onBlur={add}
        />
        {tags === "below" && value.length > 0 && (
          <div className="flex flex-wrap gap-1.5">{tagList}</div>
        )}
      </div>
    );
  }

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      className="flex min-h-8 w-full cursor-text flex-wrap items-center gap-1.5 rounded-lg border border-input bg-transparent px-2 py-1 transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30"
    >
      {tagList}
      <input
        ref={inputRef}
        id={id}
        value={draft}
        placeholder={value.length === 0 ? placeholder : undefined}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            add();
          } else if (e.key === "Backspace" && draft === "" && value.length > 0) {
            onChange(value.slice(0, -1));
          }
        }}
        onBlur={add}
        className="h-6 min-w-24 flex-1 bg-transparent px-1 text-sm outline-none placeholder:text-muted-foreground"
      />
    </div>
  );
}
