"use client";

import { useEffect, useState } from "react";
import { FALLBACK_PRICE_ITEMS, fetchPriceItems, fmtAmount, type PriceItem } from "@/lib/prices";

/**
 * Cena usposabljanja ali preizkusa znanja, prebrana iz cenika (Supabase `price_items`,
 * ureja se v /admin/cenik) — da stran Izobraževanja ne kaže druge cene kot Ceniki.
 * 5. 12. 2026 je bila tu ročno zapisana stara cena (195 € namesto 230 €).
 */
export type VrstaCene = "usposabljanje" | "preizkus";

function najdi(items: PriceItem[], vrsta: VrstaCene): PriceItem | undefined {
  const vzorec = vrsta === "preizkus" ? /preizkus|izpit/i : /usposabljanj/i;
  return items.find(
    (i) => i.section === "Usposabljanja" && i.price != null && vzorec.test(`${i.title} ${i.subtitle ?? ""}`) &&
      // »Osnovno usposabljanje« ne sme ujeti postavke preizkusa in obratno.
      (vrsta === "preizkus" || !/preizkus|izpit/i.test(i.title)),
  );
}

function zapis(i: PriceItem | undefined): string {
  return i ? `${fmtAmount(i.price)} €${i.unit ?? ""}` : "";
}

export default function CenaIzCenika({ vrsta }: { vrsta: VrstaCene }) {
  const [cena, setCena] = useState(() => zapis(najdi(FALLBACK_PRICE_ITEMS, vrsta)));

  useEffect(() => {
    let ziv = true;
    fetchPriceItems().then((items) => {
      const z = zapis(najdi(items, vrsta));
      if (ziv && z) setCena(z);
    });
    return () => { ziv = false; };
  }, [vrsta]);

  return <>{cena}</>;
}
