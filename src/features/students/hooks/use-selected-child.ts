import { useState } from "react";

export function useSelectedChild(children: readonly { id: string }[]) {
  const [selected, setSelected] = useState(() => typeof document === "undefined" ? "" :
    document.cookie.split("; ").find(row => row.startsWith("lastSelectedStudent="))?.split("=")[1] ?? "");
  const active = children.some(child => child.id === selected) ? selected : children[0]?.id ?? "";
  return [active, (id: string) => {
    setSelected(id);
    document.cookie = `lastSelectedStudent=${id}; path=/; max-age=31536000`;
  }] as const;
}
