/**
 * Izpolnjena prijavnica SD Fenix na usposabljanje ali izpit o ravnanju z orožjem —
 * za tisk in podpis na strelišču. Besedilo je enako papirnima prijavnicama
 * (public/prijava-usposabljanje-vro.pdf, public/prijava-izpit-vro.pdf). Izpis gre kot
 * HTML v novo okno (tisk iz brskalnika): PDF knjižnica brez vgrajene pisave ne zna č.
 */
export type VrstaPrijave = 'usposabljanje' | 'izpit'

export interface PrijavaVro {
  kind: VrstaPrijave
  attempt: string
  full_name: string
  birth_date: string   // LLLL-MM-DD
  birth_place: string
  address: string
  phone: string
  email: string
}

export const POGOJI_IZPITA =
  'Pogoji za pristop k izpitu so izpolnjena prijavnica, plačilo, ter potrditev prisotnosti do datuma določenega v ' +
  'elektronskem obvestilu, ki ga prejmete, ko je znan termin izpita. V kolikor odsotnost sporočite do datuma, ' +
  'določenega v obvestilu, se plačilo izpita upošteva za (eden) naslednji zaporedni izpitni rok. Vsak izpitni rok po ' +
  'prvem zaporednem je ponovno plačljiv. V primeru neupravičene odsotnosti, je za udeležbo na izpitu zahtevano ' +
  'ponovno plačilo. Po datumu, ki je določen v obvestilu organizatorja, se vsaka odjava od izpita upošteva kot ' +
  'neupravičena. S podpisom na prijavi za preizkus znanja se strinjate z navedenimi pogoji.'

export function slDatum(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  return m ? `${Number(m[3])}. ${Number(m[2])}. ${m[1]}` : iso
}

function esc(v: string): string {
  return v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function stran(p: PrijavaVro): string {
  const izpit = p.kind === 'izpit'
  const polje = (naziv: string, vrednost: string) =>
    `<div class="polje"><div class="naziv">${naziv}</div><div class="vrednost">${esc(vrednost)}</div></div>`
  return `<section class="list">
    <div class="glava">STRELSKO DRUŠTVO FENIX<br>Ulica heroja Šaranoviča 36, 2000 Maribor</div>
    <p class="zadeva">ZADEVA: <b>${izpit ? 'Prijava k preizkusu znanja o ravnanju z orožjem' : 'Prijava k usposabljanju o ravnanju z orožjem'}</b></p>
    <p class="uvod">${izpit
      ? 'Na podlagi 12. člena Pravilnika o usposabljanju in preizkusu znanja o ravnanju z orožjem (Uradni list RS, št. 102/15, 45/22)'
      : 'Na podlagi Pravilnika o usposabljanju in preizkusu znanja o ravnanju z orožjem (Uradni list RS, št. 102/15)'}
      se prijavljam <b><u>${esc(p.attempt)}</u></b> ${izpit ? 'k preizkusu znanja o ravnanju z orožjem.' : 'k usposabljanju o ravnanju z orožjem.'}</p>
    ${polje('Ime in priimek:', p.full_name)}
    ${polje('Datum in kraj rojstva:', `${slDatum(p.birth_date)}, ${p.birth_place}`)}
    ${polje('Naslov prebivališča (ulica, hišna št., pošta, kraj):', p.address)}
    ${polje('Telefon:', p.phone)}
    ${polje('Elektronska pošta:', p.email)}
    <div class="podpis">
      <div><div class="naziv2">Datum:</div><div class="crta"></div></div>
      <div><div class="naziv2">Podpis kandidata (tke):</div><div class="crta"></div></div>
    </div>
    ${izpit ? `<p class="pogoji">${POGOJI_IZPITA}</p>` : ''}
  </section>`
}

/** Odpre novo okno z izpolnjenimi prijavnicami (ena na stran) in sproži tisk. */
export function natisniPrijavnice(prijave: PrijavaVro[]): boolean {
  const w = window.open('', '_blank')
  if (!w) return false
  w.document.write(`<!doctype html><html lang="sl"><head><meta charset="utf-8"><title>Prijavnica SD Fenix</title><style>
    @page { size: A4; margin: 22mm 20mm; }
    body { font-family: Arial, Helvetica, sans-serif; color: #000; font-size: 12pt; margin: 0; }
    .list { page-break-after: always; padding: 4mm 0; }
    .list:last-child { page-break-after: auto; }
    .glava { font-weight: 700; line-height: 1.5; margin-bottom: 14mm; }
    .zadeva { margin: 0 0 10mm; }
    .uvod { line-height: 1.5; margin: 0 0 9mm; text-align: justify; }
    .polje { margin-bottom: 7mm; }
    .naziv { font-weight: 700; margin-bottom: 2mm; }
    .vrednost { border-bottom: 1px solid #000; min-height: 7mm; padding: 1mm 1mm 1mm; font-size: 13pt; }
    .podpis { display: flex; justify-content: space-between; margin-top: 22mm; }
    .podpis > div { width: 60mm; }
    .naziv2 { margin-bottom: 12mm; }
    .crta { border-bottom: 1px solid #000; }
    .pogoji { font-size: 8.5pt; font-weight: 700; line-height: 1.35; margin-top: 14mm; }
    @media screen { body { background: #ddd; } .list { background: #fff; width: 170mm; margin: 8mm auto; padding: 20mm; box-shadow: 0 2px 10px rgba(0,0,0,.25); } }
  </style></head><body>${prijave.map(stran).join('')}<script>window.onload=function(){setTimeout(function(){window.print()},300)}<\/script></body></html>`)
  w.document.close()
  return true
}
