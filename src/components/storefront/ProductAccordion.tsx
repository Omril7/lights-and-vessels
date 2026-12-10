"use client";

import { useId, useState, type ReactNode } from "react";

export type AccordionItem = { id: string; label: string; content: ReactNode };

/**
 * Product info accordion: an ink line on top, hairlines between rows,
 * 52px rows with the label on one side and + / − on the other.
 * Only one row is open at a time; the first is open by default.
 */
export function ProductAccordion({ items }: { items: AccordionItem[] }) {
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);
  const base = useId();

  return (
    <div className="border-t border-ink">
      {items.map((item) => {
        const expanded = open === item.id;
        const btnId = `${base}-${item.id}-btn`;
        const panelId = `${base}-${item.id}-panel`;
        return (
          <div key={item.id} className="border-b border-hairline">
            <h2>
              <button
                id={btnId}
                type="button"
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => setOpen(expanded ? null : item.id)}
                className="flex min-h-btn w-full items-center justify-between text-start text-body font-normal text-ink transition-colors hover:text-accent"
              >
                <span>{item.label}</span>
                <span aria-hidden className="text-lg font-light">
                  {expanded ? "−" : "+"}
                </span>
              </button>
            </h2>
            <div
              id={panelId}
              role="region"
              aria-labelledby={btnId}
              hidden={!expanded}
              className="pb-[18px] text-body"
            >
              {item.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}
