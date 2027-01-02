"use client";

import { useEffect, useRef } from "react";
import { Plant } from "../../types/dashboard.types";
import Button from "../common/Button";
import Icon from "../common/Icon";
import { displayPlantName } from "../../lib/care";
import CareHistoryList from "./CareHistoryList";

export default function CareHistoryDialog({ plant, token, onClose }: { plant: Plant; token: string; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose, plant._id, token]);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-forest/35 p-4" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-labelledby="care-history-title" className="max-h-[min(680px,90vh)] w-full max-w-lg overflow-y-auto rounded-lg border border-line bg-page p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sage">Care history</p>
            <h2 id="care-history-title" className="mt-1 font-display text-2xl text-forest">{displayPlantName(plant)}</h2>
            {plant.nickname && <p className="text-sm text-muted">{plant.name} · {plant.room}</p>}
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close care history" className="grid size-9 place-items-center rounded-full text-muted hover:bg-tint hover:text-forest"><Icon name="close" className="size-4" /></button>
        </div>
        <div className="mt-6">
          <CareHistoryList plant={plant} token={token} />
        </div>
        <Button variant="outline" onClick={onClose} className="mt-6 w-full">Close</Button>
      </section>
    </div>
  );
}
