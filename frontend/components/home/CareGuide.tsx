"use client";

import { useState } from "react";
import Dialog from "../common/Dialog";
import Icon, { IconName } from "../common/Icon";

const tips: { icon: IconName; title: string; body: string }[] = [
  { icon: "sun", title: "Find the light first", body: "Most foliage plants like a bright spot out of direct sun. Succulents want your sunniest window." },
  { icon: "drop", title: "Check before you water", body: "Push a finger 2 to 3 cm into the soil. If it still feels damp, wait a few days." },
  { icon: "pot", title: "Give roots some room", body: "Repot when roots circle the pot or grow out of the drainage holes, one size up at a time." },
];

const questions = [
  { q: "Which plants are easiest for beginners?", a: "Start with a snake plant or a ZZ plant. Both handle lower light and do better when you water too little rather than too much." },
  { q: "Which plants are safe around pets?", a: "Open a plant to see its pet note. Spider plants, haworthia and echeveria are good choices. Keep other plants out of reach, and call a vet if your pet eats one." },
  { q: "Why are the leaves turning yellow?", a: "Too much water is the most common cause. Let the top of the soil dry out, and make sure the pot can drain." },
  { q: "Do I need to repot a new plant straight away?", a: "Usually not. Give it a couple of weeks to settle into your home first, then repot if the roots are crowded." },
];

export default function CareGuide({ label = "Read care guide" }: { label?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1 text-sm font-semibold text-forest hover:underline">
        {label} <Icon name="arrow" className="size-4" />
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Plant care guide" variant="modal">
        <div className="overflow-y-auto p-6">
          <ul className="grid gap-6 sm:grid-cols-3">
            {tips.map((tip) => (
              <li key={tip.title}>
                <Icon name={tip.icon} className="mb-3 size-7 text-forest" />
                <h3 className="mb-1 font-semibold text-forest">{tip.title}</h3>
                <p>{tip.body}</p>
              </li>
            ))}
          </ul>
          <h3 className="mb-3 mt-8 font-display text-2xl text-forest">Common questions</h3>
          <div className="border-t border-line">
            {questions.map((item) => (
              <details key={item.q} className="group border-b border-line">
                <summary className="flex list-none items-center justify-between gap-4 py-4 font-medium [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span aria-hidden="true" className="text-xl text-sage transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="max-w-[62ch] pb-5 text-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </Dialog>
    </>
  );
}
