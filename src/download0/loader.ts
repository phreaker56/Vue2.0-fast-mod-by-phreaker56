import { libc_addr } from 'download0/userland'
import { mem, BigInt, utils } from 'download0/types'
import { sysctlbyname } from 'download0/kernel'
import { lapse } from 'download0/lapse'
import { netctrl_exploit } from 'download0/netctrl_c0w_twins'
import { checkJailbroken } from 'download0/check-jailbroken'

if (typeof libc_addr === 'undefined') include('userland.js')
include('binloader.js'); include('kernel.js'); include('lapse.js'); include('netctrl_c0w_twins.js'); include('check-jailbroken.js')

const RB = ['#FF0000', '#FF7F00', '#FFFF00', '#00FF00', '#00FFFF', '#0080FF', '#FF00FF']

jsmaf.setInterval(function () {
  const ch = jsmaf.root.children
  let c = 0
  for (let i = 0; i < ch.length; i++) {
    const el = ch[i] as { background?: string; color?: string; text?: string; visible?: boolean }
    if (!el) continue
    if (el.background) el.background = '#000000'
    if (typeof el.text === 'string' && el.text.length > 0) {
      if (el.text.indexOf('Credits') !== -1 || el.text.indexOf('ufm42') !== -1 || el.text.indexOf('Select') !== -1) {
        el.visible = false
      } else if (el.text.indexOf('Phreaker56') !== -1) {
        el.color = '#00FF00'
      } else if (el.text.indexOf('Vue After Free') === 0) {
        el.color = '#FFFFFF'
      } else {
        el.color = RB[c++ % RB.length]!
      }
    }
  }
}, 50)

function get_fwversion () {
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

function start_loader () {
  log('Starting Exploit Mod v2.0 by Phreaker56')
  log('Vue After Free v2.0 - Lite')
  log('FW: ' + FW)

  if (cmp(FW, '7.00') < 0 || cmp(FW, '13.00') > 0) throw new Error('FW ' + FW)
  if (checkJailbroken()) { utils.notify('Already Jailbroken!'); return }

  if (cmp(FW, '12.02') <= 0) {
    lapse()
    waitUntil(checkJailbroken, 500, 5000, function (e) { if (e) throw e })
  } else if (cmp(FW, '12.50') >= 0) {
    netctrl_exploit()
  }
}

start_loader()
