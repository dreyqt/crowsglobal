import { useState } from 'react'
import { familyIconImage } from './data'
import { useSiteContent } from './site-content'
import { Icon, PageTop, SectionHead, field, pane, secondary, shell, useText } from './ui'

export const rankingCategories = ['Level', 'Growth Rate', 'PvP'] as const
export type RankingCategory = typeof rankingCategories[number]
type RecordRow = { character: string; classIndex: number; guild: string; union: string; level: number; growth: number; pvp: number }
type DisplayRow = Pick<RecordRow, 'character' | 'classIndex' | 'guild' | 'union'>

const records: RecordRow[] = [
  { character: 'Ashveil', guild: 'Obsidian Court', classIndex: 0, level: 68, growth: 18.6, pvp: 2290, union: 'Raven' },
  { character: 'Nightglass', guild: 'Veilbound', classIndex: 3, level: 65, growth: 15.2, pvp: 2390, union: 'Raven' },
  { character: 'Vesper', guild: 'Obsidian Court', classIndex: 2, level: 67, growth: 21.4, pvp: 2050, union: 'Raven' },
  { character: 'Cinder', guild: 'Iron Oath', classIndex: 4, level: 63, growth: 12.8, pvp: 2120, union: 'Thorn' },
  { character: 'Duskmere', guild: 'Iron Oath', classIndex: 1, level: 69, growth: 17.1, pvp: 2035, union: 'Thorn' },
  { character: 'Sable', guild: 'Veilbound', classIndex: 2, level: 71, growth: 23.7, pvp: 2410, union: 'Thorn' },
]

function rowsFor(category: RankingCategory): DisplayRow[] {
  const sorted = [...records].sort((a, b) => category === 'Level'
    ? b.level - a.level
    : category === 'Growth Rate' ? b.growth - a.growth : b.pvp - a.pvp)
  return sorted.map(record => ({
    character: record.character,
    classIndex: record.classIndex,
    guild: record.guild,
    union: record.union,
  }))
}

function Leaderboard({ category, rows, compact = false }: { category: RankingCategory; rows: DisplayRow[]; compact?: boolean }) {
  const t = useText()
  const {classes}=useSiteContent()
  return <div className="overflow-x-auto">
    <table className={`w-full ${compact?'min-w-[460px] text-xs':'min-w-[560px] text-left'}`}>
      <caption className="sr-only">{t(category)} {t('Leaderboard')}</caption>
      <thead className="border-b border-line text-xs tracking-wider text-gold uppercase">
        <tr>{['Rank', 'Character', 'Class', 'Guild', 'Union'].map(label => <th scope="col" className={`${compact?'px-2 py-2':'px-3 py-3'}`} key={label}>{t(label)}</th>)}</tr>
      </thead>
      <tbody>{rows.map((row, index) => <tr key={`${row.guild}-${row.character}`} className="border-b border-line/70 last:border-0">
        <td className={`${compact?'px-2 py-2':'px-3 py-3'} font-bold text-gold`}>{index + 1}</td>
        <th scope="row" className={`${compact?'px-2 py-2':'px-3 py-3'} font-semibold`}>{row.character}</th>
        <td className={`${compact?'px-2 py-2':'px-3 py-3'}`}><span className="inline-flex items-center gap-1"><Icon name={classes[row.classIndex].icon} custom={`family:${classes[row.classIndex].art}`} asset={familyIconImage(classes[row.classIndex])} size={18}/>{classes[row.classIndex].name}</span></td>
        <td className={`${compact?'px-2 py-2':'px-3 py-3'} text-muted`}>{row.guild}</td>
        <td className={`${compact?'px-2 py-2':'px-3 py-3'} text-muted`}>{row.union}</td>
      </tr>)}</tbody>
    </table>
  </div>
}

export function RankingPreview() {
  const [category, setCategory] = useState<RankingCategory>('Level')
  const t = useText()
  const rows = rowsFor(category).slice(0, 5)
  return <section className="flex min-w-0 flex-col lg:pl-8">
    <SectionHead label="Hall of distinction" title="Rankings"/>
    <div role="tablist" aria-label={t('Ranking category')} className="mb-3 flex flex-wrap gap-2">
      {rankingCategories.map(option => <button key={option} role="tab" aria-selected={category === option} onClick={() => setCategory(option)} className={`${category === option ? 'border-gold bg-gold text-ink' : 'border-line bg-panel text-muted hover:text-ivory'} min-h-10 border px-3 font-semibold`}>{t(option)}</button>)}
    </div>
    <div className="border border-line bg-panel p-2 sm:p-3"><Leaderboard category={category} rows={rows} compact/></div>
    <a className={`${secondary} mt-4 self-start uppercase`} href="/rankings">{t('View full rankings')} <Icon name="arrow" size={16}/></a>
  </section>
}

export default function RankingsPage({ initialCategory = 'Level' }: { initialCategory?: string }) {
  const t = useText()
  const [category, setCategory] = useState<RankingCategory>(rankingCategories.includes(initialCategory as RankingCategory) ? initialCategory as RankingCategory : 'Level')
  const [query, setQuery] = useState('')
  const rows = rowsFor(category).slice(0,100).filter(row => `${row.character} ${row.guild} ${row.union}`.toLowerCase().includes(query.trim().toLowerCase()))
  const title = `${category} Ranking`
  return <>
    <PageTop kicker="Hall of distinction" title={title} description="Browse the leading characters and guilds across the realm." art="battle"/>
    <section className={`${shell} py-10`}>
      <p className="mb-5 border border-[#7c633e] bg-[#241d14] px-4 py-3 font-semibold text-gold">{t('Demonstration data · Not connected to live servers')}</p>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label={t('Ranking category')} className="flex flex-wrap gap-2">
          {rankingCategories.map(option => <button key={option} role="tab" aria-selected={category === option} onClick={() => setCategory(option)} className={`${category === option ? 'border-gold bg-gold text-ink' : 'border-line bg-panel text-muted hover:text-ivory'} min-h-11 border px-4 font-semibold`}>{t(option)}</button>)}
        </div>
        <label className="flex min-h-11 w-full items-center gap-2 border border-line bg-panel px-3 text-muted sm:w-64"><Icon name="search" size={17}/><input aria-label={t('Search leaderboard')} className={`${field} min-h-10 border-0 bg-transparent px-0`} value={query} onChange={event => setQuery(event.target.value)} placeholder={t('Search leaderboard')}/></label>
      </div>
      <div className="overflow-x-auto border border-line bg-panel p-2 sm:p-4"><Leaderboard category={category} rows={rows}/>{!rows.length&&<p role="status" className={`${pane} mt-3`}>{t('No entries match your selection.')}</p>}</div>
    </section>
  </>
}
