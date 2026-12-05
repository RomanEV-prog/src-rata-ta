'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { POGOJI_IZPITA, natisniPrijavnice, type PrijavaVro, type VrstaPrijave } from '@/lib/prijavnica-vro'

/**
 * Spletna prijava na usposabljanje ali izpit o ravnanju z orožjem (SD Fenix).
 * Polja so ista kot na papirni prijavnici; kandidat jo podpiše na strelišču
 * (Roman, 5. 12. 2026). Prijava se shrani v RangeOS, osebje jo natisne iz admina.
 */
const API = 'https://rangeos-api.adlerhub.eu'

const prazno = {
  attempt: 'prvič', attemptOther: '', full_name: '', birth_date: '', birth_place: '',
  address: '', phone: '', email: '', website: '',
}

const inp = 'w-full rounded-lg px-3 py-2.5 text-sm text-white outline-none focus:ring-2 focus:ring-[#4f6bbd]'
const inpStyle = { background: '#0d0f14', border: '1px solid rgba(255,255,255,0.12)' }

export default function PrijavaVroPage() {
  const [kind, setKind] = useState<VrstaPrijave>('usposabljanje')
  const [f, setF] = useState(prazno)
  const [terms, setTerms] = useState(false)
  const [sending, setSending] = useState(false)
  const [err, setErr] = useState('')
  const [manjka, setManjka] = useState<string[]>([])
  const [oddano, setOddano] = useState<PrijavaVro | null>(null)

  // ?vrsta=izpit izbere izpit (povezava s strani Izobraževanja)
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('vrsta') === 'izpit') setKind('izpit')
  }, [])

  const set = (k: keyof typeof prazno, v: string) => setF(p => ({ ...p, [k]: v }))
  const attempt = f.attempt === 'drugo' ? f.attemptOther.trim() : f.attempt

  async function oddaj(e: React.FormEvent) {
    e.preventDefault()
    setErr(''); setManjka([])
    const prijava: PrijavaVro = {
      kind, attempt, full_name: f.full_name.trim(), birth_date: f.birth_date, birth_place: f.birth_place.trim(),
      address: f.address.trim(), phone: f.phone.trim(), email: f.email.trim(),
    }
    setSending(true)
    try {
      const r = await fetch(`${API}/public/training-registration`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...prijava, terms, website: f.website }),
      })
      const b = await r.json().catch(() => null)
      if (r.ok && b?.ok) { setOddano(prijava); window.scrollTo({ top: 0 }); return }
      if (r.status === 400 && Array.isArray(b?.missing)) { setErr('Prijava ni popolna. Izpolnite še:'); setManjka(b.missing); return }
      setErr(b?.message || 'Prijave ni bilo mogoče oddati. Poskusite znova ali nas pokličite na 041 207 997.')
    } catch {
      setErr('Strežnik trenutno ni dosegljiv. Poskusite pozneje ali nas pokličite na 041 207 997.')
    } finally { setSending(false) }
  }

  const naslov = kind === 'izpit' ? 'preizkus znanja o ravnanju z orožjem' : 'usposabljanje o ravnanju z orožjem'

  return (
    <section className="pt-28 pb-20" style={{ background: '#0d0f14', minHeight: '80vh' }}>
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        <h1 className="text-3xl font-black text-white tracking-wider uppercase mb-2">Prijava</h1>
        <div className="w-16 h-1 rounded-full mb-6" style={{ background: '#3dba8a' }} />

        {oddano ? (
          <div className="rounded-xl p-7" style={{ background: 'rgba(61,186,138,0.08)', border: '1px solid rgba(61,186,138,0.3)' }}>
            <h2 className="text-white font-black text-xl mb-3">Prijava je prejeta</h2>
            <p className="text-white/70 text-sm leading-relaxed mb-2">
              Hvala, {oddano.full_name}. Prijavili ste se na {oddano.kind === 'izpit' ? 'preizkus znanja' : 'usposabljanje'} o ravnanju z orožjem.
              O terminu vas obvestimo po e-pošti.
            </p>
            <p className="text-white text-sm font-semibold leading-relaxed mb-5">
              Prijavnico podpišete na strelišču (Ulica heroja Šaranoviča 36, Maribor) — pripravili jo bomo mi.
            </p>
            <div className="flex flex-wrap gap-3">
              <button onClick={() => { if (!natisniPrijavnice([oddano])) setErr('Brskalnik je blokiral novo okno — dovolite pojavna okna.') }}
                className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white hover:brightness-110" style={{ background: '#4f6bbd' }}>
                Odpri izpolnjeno prijavnico
              </button>
              <Link href="/usposabljanja" className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white/70 hover:text-white border border-white/15">
                Nazaj na izobraževanja
              </Link>
            </div>
            {err && <p className="text-red-400 text-sm mt-4">{err}</p>}
          </div>
        ) : (
          <form onSubmit={oddaj} className="rounded-xl p-6 sm:p-7 space-y-5" style={{ background: '#131720', border: '1px solid rgba(255,255,255,0.07)' }}>
            <div>
              <div className="text-white/50 text-xs font-semibold uppercase tracking-wider mb-2">Prijavljam se na</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {([['usposabljanje', 'Usposabljanje'], ['izpit', 'Izpit (preizkus znanja)']] as const).map(([k, l]) => (
                  <button type="button" key={k} onClick={() => setKind(k)}
                    className="px-4 py-3 rounded-lg text-sm font-semibold transition-colors"
                    style={{ background: kind === k ? '#4f6bbd' : '#0d0f14', color: kind === k ? '#fff' : 'rgba(255,255,255,0.55)', border: '1px solid rgba(255,255,255,0.12)' }}>
                    {l}
                  </button>
                ))}
              </div>
              <p className="text-white/40 text-xs mt-2 leading-relaxed">
                SD Fenix, Ulica heroja Šaranoviča 36, 2000 Maribor — prijava na {naslov}.
              </p>
            </div>

            <div>
              <label className="block text-white/70 text-sm mb-1.5" htmlFor="attempt">Prijavljam se</label>
              <div className="flex flex-wrap gap-2">
                <select id="attempt" value={f.attempt} onChange={e => set('attempt', e.target.value)} className={inp + ' sm:w-48'} style={inpStyle}>
                  <option value="prvič">prvič</option>
                  <option value="drugič">drugič</option>
                  <option value="drugo">drugo (vpišite)</option>
                </select>
                {f.attempt === 'drugo' && (
                  <input aria-label="Kolikokrat" placeholder="npr. tretjič" value={f.attemptOther} onChange={e => set('attemptOther', e.target.value)}
                    required maxLength={40} className={inp + ' flex-1'} style={inpStyle} />
                )}
              </div>
            </div>

            <div>
              <label className="block text-white/70 text-sm mb-1.5" htmlFor="full_name">Ime in priimek</label>
              <input id="full_name" value={f.full_name} onChange={e => set('full_name', e.target.value)} required maxLength={120}
                autoComplete="name" className={inp} style={inpStyle} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-white/70 text-sm mb-1.5" htmlFor="birth_date">Datum rojstva</label>
                <input id="birth_date" type="date" value={f.birth_date} onChange={e => set('birth_date', e.target.value)} required
                  autoComplete="bday" className={inp} style={{ ...inpStyle, colorScheme: 'dark' }} />
              </div>
              <div>
                <label className="block text-white/70 text-sm mb-1.5" htmlFor="birth_place">Kraj rojstva</label>
                <input id="birth_place" value={f.birth_place} onChange={e => set('birth_place', e.target.value)} required maxLength={120}
                  className={inp} style={inpStyle} />
              </div>
            </div>

            <div>
              <label className="block text-white/70 text-sm mb-1.5" htmlFor="address">Naslov prebivališča (ulica, hišna št., pošta, kraj)</label>
              <input id="address" value={f.address} onChange={e => set('address', e.target.value)} required maxLength={200}
                autoComplete="street-address" className={inp} style={inpStyle} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-white/70 text-sm mb-1.5" htmlFor="phone">Telefon</label>
                <input id="phone" type="tel" value={f.phone} onChange={e => set('phone', e.target.value)} required maxLength={40}
                  autoComplete="tel" className={inp} style={inpStyle} />
              </div>
              <div>
                <label className="block text-white/70 text-sm mb-1.5" htmlFor="email">Elektronska pošta</label>
                <input id="email" type="email" value={f.email} onChange={e => set('email', e.target.value)} required maxLength={254}
                  autoComplete="email" className={inp} style={inpStyle} />
              </div>
            </div>

            {/* past za robote — ljudje polja ne vidijo */}
            <input tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={e => set('website', e.target.value)}
              style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }} />

            {kind === 'izpit' && (
              <div className="rounded-lg p-4" style={{ background: '#0d0f14', border: '1px solid rgba(255,255,255,0.1)' }}>
                <p className="text-white/55 text-xs leading-relaxed mb-3">{POGOJI_IZPITA}</p>
                <label className="flex items-start gap-3 text-sm text-white/85 cursor-pointer">
                  <input type="checkbox" checked={terms} onChange={e => setTerms(e.target.checked)} required className="mt-1" />
                  <span>Strinjam se s pogoji za pristop k izpitu.</span>
                </label>
              </div>
            )}

            <p className="text-white/40 text-xs leading-relaxed">
              Podatke uporabimo samo za izvedbo usposabljanja oziroma izpita in obveščanje o terminu.{' '}
              <Link href="/obrazci-zakoni" className="underline hover:text-white/70">Izjava o zasebnosti</Link>.
              Prijavnico podpišete na strelišču.
            </p>

            {err && (
              <div className="text-red-400 text-sm">
                {err}
                {manjka.length > 0 && <ul className="list-disc pl-5 mt-1">{manjka.map(m => <li key={m}>{m}</li>)}</ul>}
              </div>
            )}

            <button type="submit" disabled={sending}
              className="w-full px-6 py-3 rounded-lg text-sm font-bold text-white transition-all hover:brightness-110 disabled:opacity-50" style={{ background: '#3dba8a' }}>
              {sending ? 'Pošiljam…' : 'Oddaj prijavo'}
            </button>
          </form>
        )}
      </div>
    </section>
  )
}
