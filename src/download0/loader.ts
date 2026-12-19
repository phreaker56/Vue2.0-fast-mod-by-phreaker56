import { libc_addr } from 'download0/userland'
import { mem, BigInt, utils } from 'download0/types'
import { sysctlbyname } from 'download0/kernel'
import { lapse } from 'download0/lapse'
import { netctrl_exploit } from 'download0/netctrl_c0w_twins'
import { checkJailbroken } from 'download0/check-jailbroken'

if (typeof libc_addr === 'undefined') include('userland.js')
include('binloader.js'); include('kernel.js'); include('lapse.js'); include('netctrl_c0w_twins.js'); include('check-jailbroken.js')

const RB = ['#FF0000', '#FF7F00', '#FFFF00', '#00FF00', '#00FFFF', '#0080FF', '#FF00FF']
let y = 145, idx = 0

new Style({ name: 't1', color: '#00FF00', size: 32 })
new Style({ name: 't2', color: '#FFFFFF', size: 26 })
RB.forEach((c, i) => new Style({ name: 'r' + i, color: c, size: 24 }))

const paint = () => {
  const ch = jsmaf.root.children
  for (let i = 0; i < ch.length; i++) {
    const el = ch[i] as { background?: string; color?: string; text?: string; visible?: boolean }
    if (el && el.background) el.background = '#000000'
    if (el && typeof el.text === 'string') el.visible = false
  }
  ch.push(new jsmaf.Text({ x: 60, y: 45, text: 'Starting Exploit Mod v2.0 by Phreaker56', color: '#00FF00', fontSize: 32, style: 't1' }))
  ch.push(new jsmaf.Text({ x: 60, y: 92, text: 'Vue After Free v2.0 - Lite', color: '#FFFFFF', fontSize: 26, style: 't2' }))
}

jsmaf.setTimeout(paint, 10)

;(globalThis as unknown as { log: (m: string) => void }).log = (m: string) => {
  if (!m) { y += 20; return }
  const i = idx++ % RB.length
  jsmaf.root.children.push(new jsmaf.Text({ x: 60, y, text: String(m), color: RB[i]!, fontSize: 24, style: 'r' + i }))
  y += 34
}

const get_fwversion = () => {
  const b = mem.malloc(8), s = mem.malloc(8)
  mem.view(s).setBigInt(0, new BigInt(8), true)
  if (!sysctlbyname('kern.sdk_version', b, s, 0, 0)) return null
  const v = mem.view(b)
  return v.getUint8(3).toString(16) + '.' + v.getUint8(2).toString(16).padStart(2, '0')
}

const FW = get_fwversion()
if (!FW) { error('ERROR: FW'); throw new Error('FW') }

const cmp = (a: string, b: string) => {
  const x = a.split('.').map(Number), z = b.split('.').map(Number)
  return x[0] === z[0] ? x[1]! - z[1]! : x[0]! - z[0]!
}

if (cmp(FW, '7.00') < 0 || cmp(FW, '13.00') > 0) throw new Error('FW ' + FW)
if (checkJailbroken()) {
  utils.notify('Already Jailbroken!')
} else if (cmp(FW, '12.02') <= 0) {
  lapse()
  waitUntil(checkJailbroken, 500, 5000, (e) => { if (e) throw e })
} else if (cmp(FW, '12.50') >= 0) {
  netctrl_exploit()
}
