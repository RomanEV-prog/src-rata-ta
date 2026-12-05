"use client";

import { useEffect, useState } from "react";

const API = "https://rangeos-api.adlerhub.eu";
const BP = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/**
 * Plakat usposabljanja: slika je vedno ista (public/usposabljanje-plakat.png, brez
 * datuma), čez njo se izpiše termin iz RangeOS (/public/config → trainingDate), ki ga
 * osebje vpiše v adminu. Brez termina (ali ob nedosegljivem strežniku) piše
 * »Termin objavimo kmalu«. Mere besedila so v odstotkih slike 1000 × 1000.
 */
export default function PlakatUsposabljanja() {
  const [termin, setTermin] = useState<string | null>(null);

  useEffect(() => {
    let ziv = true;
    fetch(`${API}/public/config`)
      .then((r) => r.json())
      .then((b) => { if (ziv) setTermin(String(b?.data?.trainingDate ?? "").trim()); })
      .catch(() => { if (ziv) setTermin(""); });
    return () => { ziv = false; };
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-xl overflow-hidden rounded-xl" style={{ containerType: "inline-size", aspectRatio: "1 / 1" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${BP}/usposabljanje-plakat.png`} alt="SD Fenix organizira usposabljanje o varnem ravnanju z orožjem" className="absolute inset-0 h-full w-full" />
      <div
        className="absolute text-white"
        style={{
          left: "7.6%", top: "59.3%", right: "45%",
          fontFamily: '"Noto Serif", Georgia, "Times New Roman", serif',
          fontWeight: 700, fontSize: "2.9cqw", lineHeight: 1.5, whiteSpace: "nowrap",
        }}
      >
        {termin === null ? "" : termin || "Termin objavimo kmalu"}
      </div>
    </div>
  );
}
