'use client'
import { useCallback, useEffect, useState } from 'react'
import { natisniPrijavnice, slDatum, type PrijavaVro } from '@/lib/prijavnica-vro'

/**
 * Admin: spletne prijave na usposabljanje in izpit (RangeOS /training-registrations)
 * ter termin usposabljanja, ki ga kaže plakat na strani Izobraževanja.
 */
const API = 'https://rangeos-api.adlerhub.eu'

interface Prijava extends PrijavaVro {
  id: number
  status: 'new' | 'contacted' | 'confirmed' | 'rejected'
  submitted_at: number
}

const STATUS: Record<Prijava['status'], [string, string]> = {
  new: ['Nova', '#7a8cc9'], contacted: ['Kontaktiran', '#f59e0b'], confirmed: ['Potrjena', '#3dba8a'], rejected: ['Zavrnjena', '#ef4444'],
}

export default function AdminUsposabljanja({ token, onCount }: { token: string; onCount?: (n: number) => void }) {
  const [prijave, setPrijave] = useState<Prijava[]>([])
  const [termin, setTermin] = useState('')
  const [msg, setMsg] = useState('')
  const [nalagam, setNalagam] = useState(true)
  const [staraRazlicica, setStaraRazlicica] = useState(false)

  const nalozi = useCallback(async () => {
    try {
      const r = await fetch(`${API}/training-registrations`, { headers: { Authorization: `Bearer ${token}` } })
      if (r.status === 404) { setStaraRazlicica(true); return }
      const b = await r.json()
      if (b.ok) { setPrijave(b.data); onCount?.(b.data.filter((p: Prijava) => p.status === 'new').length) }
      else setMsg('Napaka: ' + (b.message ?? 'seznama ni mogoče naložiti'))
    } catch { setMsg('RangeOS ni dosegljiv.') }
    finally { setNalagam(false) }
  }, [token, onCount])

  useEffect(() => {
    nalozi()
    fetch(`${API}/public/config`).then(r => r.json()).then(b => setTermin(String(b?.data?.trainingDate ?? ''))).catch(() => {})
  }, [nalozi])

  async function shraniTermin() {
    setMsg('')
    try {
      const r = await fetch(`${API}/public/config`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ trainingDate: termin.trim() }),
      })
      const b = await r.json()
      setMsg(b.ok ? '✓ Termin shranjen — plakat na strani Izobraževanja ga že kaže.' : 'Napaka: ' + (b.message ?? 'termina ni mogoče shraniti'))
    } catch { setMsg('RangeOS ni dosegljiv.') }
  }

  async function status(id: number, s: Prijava['status']) {
    await fetch(`${API}/training-registrations/${id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ status: s }),
    })
    await nalozi()
  }

  function natisni(p: Prijava[]) {
    if (!natisniPrijavnice(p)) setMsg('Brskalnik je blokiral novo okno — dovoli pojavna okna za to stran.')
  }

  const zaTisk = prijave.filter(p => p.status !== 'rejected')

  return (
    <div className="space-y-5">
      <div className="p-5 rounded-xl" style={{ background: '#131720', border: '1px solid rgba(255,255,255,0.07)' }}>
        <h2 className="text-white font-bold mb-1">Termin usposabljanja na plakatu</h2>
        <p className="text-white/40 text-xs mb-3">Besedilo se izpiše na plakatu na strani Izobraževanja, npr. »28. in 29. november 2026«. Prazno polje pokaže »Termin objavimo kmalu«.</p>
        <div className="flex flex-wrap gap-2">
          <input value={termin} onChange={e => setTermin(e.target.value)} maxLength={80} placeholder="28. in 29. november 2026"
            className="flex-1 min-w-[220px] rounded-lg px-3 py-2 text-sm text-white outline-none" style={{ background: '#0d0f14', border: '1px solid rgba(255,255,255,0.12)' }} />
          <button onClick={shraniTermin} className="px-4 py-2 rounded-lg text-white text-sm font-semibold hover:brightness-110" style={{ background: '#4f6bbd' }}>Shrani termin</button>
        </div>
      </div>

      {msg && <p className="text-sm" style={{ color: msg.startsWith('✓') ? '#3dba8a' : '#f87171' }}>{msg}</p>}
      {staraRazlicica && <p className="text-amber-400 text-sm">RangeOS na recepciji še nima te funkcije (potrebna je različica 0.8.61 ali novejša).</p>}

      {zaTisk.length > 0 && (
        <div className="flex justify-end">
          <button onClick={() => natisni(zaTisk)} className="px-4 py-2 rounded-xl text-white text-sm font-semibold hover:brightness-110" style={{ background: '#3dba8a' }}>
            🖨 Natisni vse prijavnice ({zaTisk.length})
          </button>
        </div>
      )}
      {!nalagam && !staraRazlicica && prijave.length === 0 && <p className="text-white/30 text-sm text-center py-10">Ni prijav</p>}

      {prijave.map(p => (
        <div key={p.id} className="p-4 rounded-xl" style={{ background: '#131720', border: '1px solid rgba(255,255,255,0.07)' }}>
          <div className="flex items-start gap-3 flex-wrap">
            <div className="flex-1 min-w-[240px]">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="text-white font-semibold text-sm">{p.full_name}</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: '#4f6bbd30', color: '#9fb0e8' }}>
                  {p.kind === 'izpit' ? 'Izpit' : 'Usposabljanje'} · {p.attempt}
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: STATUS[p.status][1] + '25', color: STATUS[p.status][1] }}>
                  {STATUS[p.status][0]}
                </span>
                <span className="text-xs text-white/30 ml-auto">{new Date(p.submitted_at).toLocaleString('sl-SI')}</span>
              </div>
              <div className="text-white/50 text-xs space-y-0.5">
                <div>{p.email} · {p.phone}</div>
                <div>Rojen(a): {slDatum(p.birth_date)}, {p.birth_place}</div>
                <div>{p.address}</div>
              </div>
            </div>
            <div className="flex gap-2 flex-wrap">
              <button onClick={() => natisni([p])} className="px-3 py-1.5 rounded-lg text-xs border border-white/10 text-white/60 hover:text-white">🖨 Prijavnica</button>
              {p.status === 'new' && (
                <button onClick={() => status(p.id, 'contacted')} className="px-3 py-1.5 rounded-lg text-xs border border-white/10 text-white/50 hover:text-white">Kontaktiran</button>
              )}
              {p.status !== 'confirmed' && p.status !== 'rejected' && (
                <>
                  <button onClick={() => status(p.id, 'confirmed')} className="px-3 py-1.5 rounded-lg text-xs border font-semibold hover:brightness-110" style={{ borderColor: '#3dba8a50', color: '#3dba8a' }}>✓ Potrdi</button>
                  <button onClick={() => status(p.id, 'rejected')} className="px-3 py-1.5 rounded-lg text-xs border border-red-500/20 text-red-400/60 hover:text-red-400">Zavrni</button>
                </>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
