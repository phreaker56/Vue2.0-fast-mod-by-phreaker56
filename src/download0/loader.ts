import { libc_addr } from 'download0/userland'
import { mem, BigInt, utils } from 'download0/types'
import { sysctlbyname } from 'download0/kernel'
import { lapse } from 'download0/lapse'
import { netctrl_exploit } from 'download0/netctrl_c0w_twins'
import { checkJailbroken } from 'download0/check-jailbroken'

if (typeof libc_addr === 'undefined') include('userland.js')
include('binloader.js'); include('kernel.js'); include('lapse.js'); include('netctrl_c0w_twins.js'); include('check-jailbroken.js')

const RB = ['#FF0000', '#FF7F00', '#FFFF00', '#00FF00', '#00FFFF', '#0080FF', '#FF00FF']
new Style({ name: 'g', color: '#00FF00', size: 28 })
new Style({ name: 'w', color: '#FFFFFF', size: 24 })
RB.forEach((c, i) => new Style({ name: 'r' + i, color: c, size: 22 }))

function styleUI () {
  try {
    const ch = jsmaf.root.children
    let c = 0, y = 50
    for (let i = 0; i < ch.length; i++) {
      const el = ch[i] as { text?: string; style?: string; color?: string; y?: number; alpha?: number }
      if (!el) continue
      if (typeof el.text !== 'string') { el.color = '#000000'; el.alpha = 0 }
      else if (/Credits|ufm42|GoldHEN|elfldr|Signin|Select|Auto|interrupt|FTP|Poopsloit/.test(el.text) || (el.text.indexOf('Vue') === 0 && i < 3)) el.y = -999
      else if (el.text) {
        el.y = y; y += 34
        if (/Phreaker56/.test(el.text)) { el.style = 'g'; el.color = '#00FF00' }
        else if (/Vue/.test(el.text)) { el.style = 'w'; el.color = '#FFFFFF' }
        else { el.style = 'r' + (c % 7); el.color = RB[c++ % 7]! }
      }
    }
  } catch (e) {}
}

function write64 (addr: BigInt, val: BigInt | number) { mem.view(addr).setBigInt(0, new BigInt(val), true) }
function read8 (addr: BigInt) { return mem.view(addr).getUint8(0) }
function malloc (size: number) { return mem.malloc(size) }

function get_fwversion () {
  const b = malloc(8), s = malloc(8)
  write64(s, 8)
  if (!sysctlbyname('kern.sdk_version', b, s, 0, 0)) return null
  return Number(read8(b.add(3))).toString(16) + '.' + Number(read8(b.add(2))).toString(16).padStart(2, '0')
}

const FW_VERSION = get_fwversion()
if (!FW_VERSION) throw new Error('FW')

function compare_version (a: string, b: string) {
  const x = a.split('.').map(Number), z = b.split('.').map(Number)
  return x[0] === z[0] ? x[1]! - z[1]! : x[0]! - z[0]!
}

function start_loader () {
  log('=== Starting Exploit Mod v2.0 by Phreaker56 ===')
  log('Vue After Free v2.0 - Lite | FW: ' + FW_VERSION)
  styleUI()
  jsmaf.setInterval(styleUI, 50)
  if (compare_version(FW_VERSION, '7.00') < 0 || compare_version(FW_VERSION, '13.00') > 0) throw new Error('FW')
  if (checkJailbroken()) { utils.notify('Jailbroken!'); return }
  if (compare_version(FW_VERSION, '12.02') <= 0) { lapse(); waitUntil(checkJailbroken, 500, 5000, (e) => { if (e) throw e }) }
  else if (compare_version(FW_VERSION, '12.50') >= 0) netctrl_exploit()
}
start_loader()
