import { useState } from 'react'
import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react'
import type { AppLang } from '@/i18n'
import type {
  CapabilityStatus,
  HomepageLocaleSections,
  HomepageSectionsConfig,
  HomepageSectionsVisibility,
} from '@/shared/types'

interface HomepageSectionsEditorProps {
  sectionsConfig: HomepageSectionsConfig
  editLang: AppLang
  onChange: (next: HomepageSectionsConfig) => void
}

const STATUS_OPTIONS: CapabilityStatus[] = [
  'Verified (CMS Layer)',
  'Engine Scope (Pending Verification)',
  'Planned / Roadmap',
]

function SectionCard({
  title,
  sectionKey,
  visible,
  onToggleVisible,
  expanded,
  onToggleExpand,
  children,
}: {
  title: string
  sectionKey: string
  visible: boolean
  onToggleVisible: (v: boolean) => void
  expanded: boolean
  onToggleExpand: () => void
  children: React.ReactNode
}) {
  return (
    <div className="rounded-[24px] bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-6 py-4 min-w-0">
        <button
          type="button"
          onClick={onToggleExpand}
          className="flex items-center gap-2.5 min-w-0 flex-1 text-left"
        >
          {expanded ? (
            <ChevronUp size={18} className="text-slate-500 shrink-0" />
          ) : (
            <ChevronDown size={18} className="text-slate-500 shrink-0" />
          )}
          <h3
            className="text-[16px] font-semibold tracking-[-0.025em] text-slate-800 whitespace-nowrap truncate"
            title={title}
          >
            {title}
          </h3>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[-0.015em] ${
              visible ? 'bg-emerald-600/10 text-emerald-600' : 'bg-slate-200 text-slate-600'
            }`}
          >
            {visible ? 'Tampil' : 'Tersembunyi'}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={visible}
            aria-label={`Toggle ${sectionKey}`}
            onClick={() => onToggleVisible(!visible)}
            className={`relative h-5 w-9 rounded-full transition-colors ${
              visible ? 'bg-blue-600' : 'bg-slate-300'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
                visible ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {expanded && <div className="border-t border-slate-100 px-6 py-5 space-y-4">{children}</div>}
    </div>
  )
}

export function HomepageSectionsEditor({
  sectionsConfig,
  editLang,
  onChange,
}: HomepageSectionsEditorProps) {
  const [openKey, setOpenKey] = useState<string | null>('about')
  const locale = sectionsConfig[editLang]
  const visibility = sectionsConfig.visibility

  const toggleExpand = (key: string) => setOpenKey((prev) => (prev === key ? null : key))

  const setVisibility = (key: keyof HomepageSectionsVisibility, value: boolean) => {
    onChange({
      ...sectionsConfig,
      visibility: { ...visibility, [key]: value },
    })
  }

  const updateLocale = <K extends keyof HomepageLocaleSections>(
    section: K,
    value: HomepageLocaleSections[K],
  ) => {
    onChange({
      ...sectionsConfig,
      [editLang]: {
        ...locale,
        [section]: value,
      },
    })
  }

  const langTag = editLang.toUpperCase()

  return (
    <div className="space-y-4">
      {/* 2. ABOUT */}
      <SectionCard
        title={`01 / Tentang IamJOS (${langTag})`}
        sectionKey="about"
        visible={visibility.about !== false}
        onToggleVisible={(v) => setVisibility('about', v)}
        expanded={openKey === 'about'}
        onToggleExpand={() => toggleExpand('about')}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Eyebrow</label>
            <input
              type="text"
              value={locale.about.eyebrow}
              onChange={(e) => updateLocale('about', { ...locale.about, eyebrow: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="label">Judul Section</label>
            <input
              type="text"
              value={locale.about.title}
              onChange={(e) => updateLocale('about', { ...locale.about, title: e.target.value })}
              className="input"
            />
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="label mb-0">Paragraf Deskripsi</label>
            <button
              type="button"
              onClick={() =>
                updateLocale('about', {
                  ...locale.about,
                  paragraphs: [...locale.about.paragraphs, ''],
                })
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
            >
              <Plus size={14} /> Tambah Paragraf
            </button>
          </div>
          {locale.about.paragraphs.map((p, idx) => (
            <div key={idx} className="flex gap-2">
              <textarea
                rows={3}
                value={p}
                onChange={(e) => {
                  const next = [...locale.about.paragraphs]
                  next[idx] = e.target.value
                  updateLocale('about', { ...locale.about, paragraphs: next })
                }}
                className="input resize-none flex-1"
              />
              {locale.about.paragraphs.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    updateLocale('about', {
                      ...locale.about,
                      paragraphs: locale.about.paragraphs.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg self-start"
                >
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          ))}
        </div>
      </SectionCard>

      {/* 3. CHALLENGES */}
      <SectionCard
        title={`02 / Tantangan Penerbitan (${langTag})`}
        sectionKey="challenges"
        visible={visibility.challenges !== false}
        onToggleVisible={(v) => setVisibility('challenges', v)}
        expanded={openKey === 'challenges'}
        onToggleExpand={() => toggleExpand('challenges')}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Eyebrow</label>
            <input
              type="text"
              value={locale.challenges.eyebrow}
              onChange={(e) =>
                updateLocale('challenges', { ...locale.challenges, eyebrow: e.target.value })
              }
              className="input"
            />
          </div>
          <div>
            <label className="label">Judul Section</label>
            <input
              type="text"
              value={locale.challenges.title}
              onChange={(e) =>
                updateLocale('challenges', { ...locale.challenges, title: e.target.value })
              }
              className="input"
            />
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="label mb-0">Daftar Tantangan</span>
            <button
              type="button"
              onClick={() =>
                updateLocale('challenges', {
                  ...locale.challenges,
                  items: [
                    ...locale.challenges.items,
                    {
                      num: String(locale.challenges.items.length + 1).padStart(2, '0'),
                      title: '',
                      body: '',
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
            >
              <Plus size={14} /> Tambah Item
            </button>
          </div>
          {locale.challenges.items.map((item, idx) => (
            <div key={idx} className="rounded-xl bg-slate-50 p-3.5 space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={item.num}
                  onChange={(e) => {
                    const next = [...locale.challenges.items]
                    next[idx] = { ...item, num: e.target.value }
                    updateLocale('challenges', { ...locale.challenges, items: next })
                  }}
                  className="input w-20"
                  placeholder="01"
                />
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => {
                    const next = [...locale.challenges.items]
                    next[idx] = { ...item, title: e.target.value }
                    updateLocale('challenges', { ...locale.challenges, items: next })
                  }}
                  className="input flex-1"
                  placeholder="Judul tantangan"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateLocale('challenges', {
                      ...locale.challenges,
                      items: locale.challenges.items.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <textarea
                rows={2}
                value={item.body}
                onChange={(e) => {
                  const next = [...locale.challenges.items]
                  next[idx] = { ...item, body: e.target.value }
                  updateLocale('challenges', { ...locale.challenges, items: next })
                }}
                className="input resize-none"
                placeholder="Penjelasan singkat..."
              />
            </div>
          ))}
        </div>
      </SectionCard>

      {/* 4. CAPABILITIES */}
      <SectionCard
        title={`03 / Kapabilitas Platform (${langTag})`}
        sectionKey="capabilities"
        visible={visibility.capabilities !== false}
        onToggleVisible={(v) => setVisibility('capabilities', v)}
        expanded={openKey === 'capabilities'}
        onToggleExpand={() => toggleExpand('capabilities')}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Eyebrow</label>
            <input
              type="text"
              value={locale.capabilities.eyebrow}
              onChange={(e) =>
                updateLocale('capabilities', { ...locale.capabilities, eyebrow: e.target.value })
              }
              className="input"
            />
          </div>
          <div>
            <label className="label">Judul Section</label>
            <input
              type="text"
              value={locale.capabilities.title}
              onChange={(e) =>
                updateLocale('capabilities', { ...locale.capabilities, title: e.target.value })
              }
              className="input"
            />
          </div>
        </div>
        <div>
          <label className="label">Catatan Transparansi</label>
          <textarea
            rows={2}
            value={locale.capabilities.note}
            onChange={(e) =>
              updateLocale('capabilities', { ...locale.capabilities, note: e.target.value })
            }
            className="input resize-none"
          />
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="label mb-0">Daftar Kapabilitas</span>
            <button
              type="button"
              onClick={() =>
                updateLocale('capabilities', {
                  ...locale.capabilities,
                  items: [
                    ...locale.capabilities.items,
                    {
                      code: String(locale.capabilities.items.length + 1).padStart(2, '0'),
                      title: '',
                      description: '',
                      status: 'Verified (CMS Layer)',
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
            >
              <Plus size={14} /> Tambah Kapabilitas
            </button>
          </div>
          {locale.capabilities.items.map((cap, idx) => (
            <div key={idx} className="rounded-xl bg-slate-50 p-3.5 space-y-2">
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={cap.code}
                  onChange={(e) => {
                    const next = [...locale.capabilities.items]
                    next[idx] = { ...cap, code: e.target.value }
                    updateLocale('capabilities', { ...locale.capabilities, items: next })
                  }}
                  className="input w-16"
                />
                <input
                  type="text"
                  value={cap.title}
                  onChange={(e) => {
                    const next = [...locale.capabilities.items]
                    next[idx] = { ...cap, title: e.target.value }
                    updateLocale('capabilities', { ...locale.capabilities, items: next })
                  }}
                  className="input flex-1 min-w-[180px]"
                  placeholder="Nama kapabilitas"
                />
                <select
                  value={cap.status}
                  onChange={(e) => {
                    const next = [...locale.capabilities.items]
                    next[idx] = { ...cap, status: e.target.value as CapabilityStatus }
                    updateLocale('capabilities', { ...locale.capabilities, items: next })
                  }}
                  className="input w-auto"
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    updateLocale('capabilities', {
                      ...locale.capabilities,
                      items: locale.capabilities.items.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <textarea
                rows={2}
                value={cap.description}
                onChange={(e) => {
                  const next = [...locale.capabilities.items]
                  next[idx] = { ...cap, description: e.target.value }
                  updateLocale('capabilities', { ...locale.capabilities, items: next })
                }}
                className="input resize-none"
                placeholder="Deskripsi kapabilitas..."
              />
            </div>
          ))}
        </div>
      </SectionCard>

      {/* 5. ARCHITECTURE */}
      <SectionCard
        title={`04 / Teknologi & Arsitektur (${langTag})`}
        sectionKey="architecture"
        visible={visibility.architecture !== false}
        onToggleVisible={(v) => setVisibility('architecture', v)}
        expanded={openKey === 'architecture'}
        onToggleExpand={() => toggleExpand('architecture')}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Eyebrow</label>
            <input
              type="text"
              value={locale.architecture.eyebrow}
              onChange={(e) =>
                updateLocale('architecture', { ...locale.architecture, eyebrow: e.target.value })
              }
              className="input"
            />
          </div>
          <div>
            <label className="label">Judul Section</label>
            <input
              type="text"
              value={locale.architecture.title}
              onChange={(e) =>
                updateLocale('architecture', { ...locale.architecture, title: e.target.value })
              }
              className="input"
            />
          </div>
        </div>
        <div>
          <label className="label">Deskripsi Utama</label>
          <textarea
            rows={2}
            value={locale.architecture.description}
            onChange={(e) =>
              updateLocale('architecture', { ...locale.architecture, description: e.target.value })
            }
            className="input resize-none"
          />
        </div>
        <div className="space-y-2">
          <label className="label">Pilar Arsitektur</label>
          {locale.architecture.pillars.map((pillar, idx) => (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3">
              <input
                type="text"
                value={pillar.title}
                onChange={(e) => {
                  const next = [...locale.architecture.pillars]
                  next[idx] = { ...pillar, title: e.target.value }
                  updateLocale('architecture', { ...locale.architecture, pillars: next })
                }}
                className="input"
                placeholder="Judul pilar"
              />
              <input
                type="text"
                value={pillar.body}
                onChange={(e) => {
                  const next = [...locale.architecture.pillars]
                  next[idx] = { ...pillar, body: e.target.value }
                  updateLocale('architecture', { ...locale.architecture, pillars: next })
                }}
                className="input"
                placeholder="Deskripsi pilar"
              />
            </div>
          ))}
        </div>
        <div>
          <label className="label">Judul Diagram Lapisan</label>
          <input
            type="text"
            value={locale.architecture.diagram_title}
            onChange={(e) =>
              updateLocale('architecture', {
                ...locale.architecture,
                diagram_title: e.target.value,
              })
            }
            className="input"
          />
        </div>
        <div className="space-y-2">
          <label className="label">Lapisan Sistem</label>
          {locale.architecture.layers.map((layer, idx) => (
            <div key={idx} className="rounded-xl bg-slate-50 p-3 space-y-2">
              <input
                type="text"
                value={layer.badge}
                onChange={(e) => {
                  const next = [...locale.architecture.layers]
                  next[idx] = { ...layer, badge: e.target.value }
                  updateLocale('architecture', { ...locale.architecture, layers: next })
                }}
                className="input"
                placeholder="Label lapisan"
              />
              <input
                type="text"
                value={layer.items}
                onChange={(e) => {
                  const next = [...locale.architecture.layers]
                  next[idx] = { ...layer, items: e.target.value }
                  updateLocale('architecture', { ...locale.architecture, layers: next })
                }}
                className="input"
                placeholder="Komponen lapisan"
              />
            </div>
          ))}
        </div>
      </SectionCard>

      {/* 6. ECOSYSTEM */}
      <SectionCard
        title={`05 / Ekosistem Penerbitan (${langTag})`}
        sectionKey="ecosystem"
        visible={visibility.ecosystem !== false}
        onToggleVisible={(v) => setVisibility('ecosystem', v)}
        expanded={openKey === 'ecosystem'}
        onToggleExpand={() => toggleExpand('ecosystem')}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Eyebrow</label>
            <input
              type="text"
              value={locale.ecosystem.eyebrow}
              onChange={(e) =>
                updateLocale('ecosystem', { ...locale.ecosystem, eyebrow: e.target.value })
              }
              className="input"
            />
          </div>
          <div>
            <label className="label">Judul Section</label>
            <input
              type="text"
              value={locale.ecosystem.title}
              onChange={(e) =>
                updateLocale('ecosystem', { ...locale.ecosystem, title: e.target.value })
              }
              className="input"
            />
          </div>
        </div>
        {locale.ecosystem.cards.map((card, idx) => (
          <div key={idx} className="rounded-xl bg-slate-50 p-3 space-y-2">
            <input
              type="text"
              value={card.title}
              onChange={(e) => {
                const next = [...locale.ecosystem.cards]
                next[idx] = { ...card, title: e.target.value }
                updateLocale('ecosystem', { ...locale.ecosystem, cards: next })
              }}
              className="input"
              placeholder="Judul kartu"
            />
            <textarea
              rows={2}
              value={card.body}
              onChange={(e) => {
                const next = [...locale.ecosystem.cards]
                next[idx] = { ...card, body: e.target.value }
                updateLocale('ecosystem', { ...locale.ecosystem, cards: next })
              }}
              className="input resize-none"
            />
          </div>
        ))}
      </SectionCard>

      {/* 7. WHY IAMJOS + PUBLICATIONS + FAQ */}
      <SectionCard
        title={`06 / Mengapa IamJOS, Publikasi & FAQ (${langTag})`}
        sectionKey="why"
        visible={visibility.why !== false}
        onToggleVisible={(v) => setVisibility('why', v)}
        expanded={openKey === 'why'}
        onToggleExpand={() => toggleExpand('why')}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Eyebrow</label>
            <input
              type="text"
              value={locale.why.eyebrow}
              onChange={(e) => updateLocale('why', { ...locale.why, eyebrow: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="label">Judul Section</label>
            <input
              type="text"
              value={locale.why.title}
              onChange={(e) => updateLocale('why', { ...locale.why, title: e.target.value })}
              className="input"
            />
          </div>
        </div>
        {locale.why.cards.map((card, idx) => (
          <div key={idx} className="rounded-xl bg-slate-50 p-3 space-y-2">
            <input
              type="text"
              value={card.title}
              onChange={(e) => {
                const next = [...locale.why.cards]
                next[idx] = { ...card, title: e.target.value }
                updateLocale('why', { ...locale.why, cards: next })
              }}
              className="input"
            />
            <textarea
              rows={2}
              value={card.body}
              onChange={(e) => {
                const next = [...locale.why.cards]
                next[idx] = { ...card, body: e.target.value }
                updateLocale('why', { ...locale.why, cards: next })
              }}
              className="input resize-none"
            />
          </div>
        ))}

        <div className="border-t border-slate-100 pt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={visibility.publications !== false}
                onChange={(e) => setVisibility('publications', e.target.checked)}
                className="rounded border-slate-300 text-blue-600"
              />
              Tampilkan Bagian Publikasi Terbaru
            </label>
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={visibility.faq !== false}
                onChange={(e) => setVisibility('faq', e.target.checked)}
                className="rounded border-slate-300 text-blue-600"
              />
              Tampilkan Bagian FAQ (Konten dikelola di menu FAQ)
            </label>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="label">Eyebrow Publikasi</label>
              <input
                type="text"
                value={locale.publications.eyebrow}
                onChange={(e) =>
                  updateLocale('publications', { ...locale.publications, eyebrow: e.target.value })
                }
                className="input"
              />
            </div>
            <div>
              <label className="label">Judul Publikasi</label>
              <input
                type="text"
                value={locale.publications.title}
                onChange={(e) =>
                  updateLocale('publications', { ...locale.publications, title: e.target.value })
                }
                className="input"
              />
            </div>
            <div>
              <label className="label">Judul FAQ</label>
              <input
                type="text"
                value={locale.faq.title}
                onChange={(e) => updateLocale('faq', { ...locale.faq, title: e.target.value })}
                className="input"
              />
            </div>
          </div>
        </div>
      </SectionCard>

      {/* 8. DEMO REQUEST SECTION */}
      <SectionCard
        title={`07 / Formulir Permintaan Demo (${langTag})`}
        sectionKey="demo"
        visible={visibility.demo !== false}
        onToggleVisible={(v) => setVisibility('demo', v)}
        expanded={openKey === 'demo'}
        onToggleExpand={() => toggleExpand('demo')}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Eyebrow</label>
            <input
              type="text"
              value={locale.demo.eyebrow}
              onChange={(e) => updateLocale('demo', { ...locale.demo, eyebrow: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="label">Judul Section</label>
            <input
              type="text"
              value={locale.demo.title}
              onChange={(e) => updateLocale('demo', { ...locale.demo, title: e.target.value })}
              className="input"
            />
          </div>
        </div>
        <div>
          <label className="label">Deskripsi Ajakan</label>
          <textarea
            rows={2}
            value={locale.demo.description}
            onChange={(e) => updateLocale('demo', { ...locale.demo, description: e.target.value })}
            className="input resize-none"
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Teks Sasaran Audiens</label>
            <input
              type="text"
              value={locale.demo.audience_text}
              onChange={(e) =>
                updateLocale('demo', { ...locale.demo, audience_text: e.target.value })
              }
              className="input"
            />
          </div>
          <div>
            <label className="label">Teks Ruang Lingkup Sesi</label>
            <input
              type="text"
              value={locale.demo.scope_text}
              onChange={(e) => updateLocale('demo', { ...locale.demo, scope_text: e.target.value })}
              className="input"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Label Tombol Kirim</label>
            <input
              type="text"
              value={locale.demo.submit_label}
              onChange={(e) =>
                updateLocale('demo', { ...locale.demo, submit_label: e.target.value })
              }
              className="input"
            />
          </div>
          <div>
            <label className="label">Judul Pesan Sukses</label>
            <input
              type="text"
              value={locale.demo.success_title}
              onChange={(e) =>
                updateLocale('demo', { ...locale.demo, success_title: e.target.value })
              }
              className="input"
            />
          </div>
        </div>
      </SectionCard>
    </div>
  )
}
