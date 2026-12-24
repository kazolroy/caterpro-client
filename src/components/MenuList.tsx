import type { MenuItem } from "@/lib/types";
import { Img } from "./ui";

export const MenuList = ({ items }: { items: MenuItem[] }) => (
  <ul className="grid auto-rows-fr gap-4 sm:grid-cols-2">
    {items.map((m, i) => (
      <li key={m._id ?? i} className="flex gap-3 rounded-box border border-base-300 bg-base-100 p-3">
        {m.image ? <Img src={m.image} alt={m.name} className="size-20 shrink-0 rounded-field" /> : (
          <span aria-hidden className="grid size-20 shrink-0 place-items-center rounded-field bg-base-200 font-display text-2xl text-primary">{m.name[0]}</span>
        )}
        <div>
          <h3 className="font-semibold">{m.name}</h3>
          <span className="badge badge-sm badge-outline badge-secondary my-1">{m.category}</span>
          <p className="text-sm text-base-content/70">{m.description}</p>
        </div>
      </li>
    ))}
  </ul>
);
