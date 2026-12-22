import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const html = readFileSync('index.html', 'utf8')
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1]
const links = [...html.matchAll(/href="([^"]+)"/g)].map(m => m[1].replaceAll('&amp;', '&'))
const editor = 'https://fpdf.app/online/en/?utm_source=github&utm_medium=referral&utm_campaign=fpdf_practice&utm_content=quiet_zone'
assert.deepEqual(links.slice(0,5), [editor, '#sample', 'https://fpdf.app/pricing#early-access', 'quiet-zone.pdf', editor])
assert.ok(readFileSync('quiet-zone.pdf').toString('ascii',0,5) === '%PDF-')
assert.doesNotMatch(html, /fetch\(|sendBeacon|localStorage|<script src/)
const deadline = Date.parse('2027-03-20T15:04:00Z')
for (const [search, expected] of [['','zh'],['?lang=en','en'],['?lang=es','es'],['?lang=constructor','en']]) {
  const items = Array.from({length:14},()=>({textContent:'English'}))
  const nodes = {select:{},progress:{},'#count':{},'#offer':{}}
  let count = 0
  const document = {
    documentElement:{}, querySelector:s=>nodes[s],
    querySelectorAll:s=>s==='input:checked'?Array(count):items
  }
  let now = deadline - 1
  vm.runInNewContext(script, {document, navigator:{language:'zh-CN'}, location:{search}, URLSearchParams, Date:{now:()=>now,parse:Date.parse}})
  assert.equal(document.documentElement.lang,expected)
  assert.ok(items.every(i=>i.textContent))
  assert.match(nodes['#offer'].textContent,/12/)
  count = 3
  document.onchange()
  assert.equal(nodes.progress.value,3)
  now = deadline
  nodes.select.value='en'
  nodes.select.onchange()
  assert.equal(nodes['#offer'].textContent,'')
  assert.equal(nodes['#count'].textContent,'3 / 3')
}
