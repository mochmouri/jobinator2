import { createClient } from '@supabase/supabase-js'
import * as fs from 'fs'
import * as path from 'path'
import { fileURLToPath } from 'url'
import * as dotenv from 'dotenv'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(__dirname, '../.env') })

const supabase = createClient(
  process.env.VITE_SUPABASE_URL!,
  process.env.VITE_SUPABASE_SERVICE_ROLE_KEY!,
)

interface ProfessionRaw {
  id: string
  name: string
  category: string
  traits: Record<string, number>
  description: string
  why: string
  related_names: string[]
}

async function clearTable(table: string, pkCol: string, sentinel: string) {
  const { error } = await supabase.from(table).delete().neq(pkCol, sentinel)
  if (error) throw new Error(`Failed to clear ${table}: ${error.message}`)
}

async function main() {
  console.log('🌱  Starting seed…\n')

  const raw: ProfessionRaw[] = JSON.parse(
    fs.readFileSync(path.resolve(__dirname, '../professions.json'), 'utf-8'),
  )

  console.log('🗑   Clearing tables…')
  await clearTable('suggestions', 'id', '00000000-0000-0000-0000-000000000000')
  await clearTable('professions', 'id', '__nonexistent__')
  console.log('    Done.\n')

  const nameToId = new Map<string, string>(raw.map(p => [p.name, p.id]))

  console.log('📋  Inserting professions…')
  const toInsert = raw.map(p => ({
    id: p.id,
    name: p.name,
    category: p.category,
    traits: p.traits,
    description: p.description,
    why: p.why,
    related_ids: p.related_names
      .map(n => nameToId.get(n))
      .filter((id): id is string => id !== undefined),
    feedback_score: 0,
  }))

  const { error } = await supabase.from('professions').insert(toInsert)
  if (error) throw new Error(`Failed to insert: ${error.message}`)

  console.log(`✅  Inserted ${toInsert.length} professions.\n`)
  console.log('Seed complete.')
}

main().catch(err => {
  console.error('Seed failed:', err.message)
  process.exit(1)
})
