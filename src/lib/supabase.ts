import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const supabase = url && key ? createClient(url, key) : null

export interface ScoreEntry {
  display_name: string
  level_reached: number
  kill_count: number
  best_rarity: string
  upgrade_count: number
  run_seconds: number
}

export async function submitScore(entry: ScoreEntry): Promise<void> {
  if (!supabase) return
  await supabase.from('scores').insert(entry)
}

export async function fetchTop20(): Promise<ScoreEntry[]> {
  if (!supabase) return []
  const { data } = await supabase
    .from('scores')
    .select('display_name, level_reached, kill_count, best_rarity, upgrade_count, run_seconds')
    .order('level_reached', { ascending: false })
    .order('kill_count', { ascending: false })
    .limit(20)
  return (data as ScoreEntry[]) ?? []
}
