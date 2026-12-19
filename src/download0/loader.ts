import { libc_addr } from 'download0/userland'
import { mem, BigInt, utils } from 'download0/types'
import { sysctlbyname } from 'download0/kernel'
import { lapse } from 'download0/lapse'
import { netctrl_exploit } from 'download0/netctrl_c0w_twins'
import { checkJailbroken } from 'download0/check-jailbroken'

if (typeof libc_addr === 'undefined') {
  include('userland.js')
}
include('binloader.js')
include('kernel.js')
include('lapse.js')
include('netctrl_c0w_twins.js')
include('check-jailbroken.js')

const RB = ['#FF0000', '#FF7F00', '#FFFF00', '#00FF00', '#00FFFF', '#0080FF', '#FF00FF']

function cleanUI () {
  const ch = jsmaf.root.children
  let c = 0
  for (let i = 0; i < ch.length; i++) {
    const el = ch[i] as { color?: string; text?: string; visible?: boolean; url?: string }
    if (!el) continue
    if (typeof el.text !== 'string') {
      el.color = '#000000'
    } else if (el.text.length > 0) {
      if (el.text.indexOf('Credits') !== -1 || el.text.indexOf('ufm42') !== -1 || el.text.indexOf('GoldHEN') !== -1 || el.text.indexOf('elfldr') !== -1 || el.text.indexOf('Signin') !== -1) {
        el.text = ''
      } else if (el.text.indexOf('Phreaker56') !== -1) {
        el.color = '#00FF00'
      } else if (el.text.indexOf('Vue After Free') !== -1) {
        el.color = '#FFFFFF'
      } else {
        el.color = RB[c++ % RB.length]!
      }
    }
  }
}

jsmaf.setTimeout(cleanUI, 20)

function get_fwversion () {
  const buf = mem.malloc(8)
  const size = mem.malloc(8)
  mem.view(size).setBigInt(0, new BigInt(8), true)
  if (sysctlbyname('kern.sdk_version', buf, size, 0, 0)) {
    const b1 = Number(mem.view(buf).getUint8(2))
    const b2 = Number(mem.view(buf).getUint8(3))
    return b2.toString(16) + '.' + b1.toString(16).padStart(2, '0')
  }
  return null
}

const FW_VERSION: string | null = get_fwversion()

if (FW_VERSION === null) {
  error('ERROR: FW')
  throw new Error('FW')
}

const compare_version = (a: string, b: string) => {
  const a_arr = a.split('.')
  const b_arr = b.split('.')
  return Number(a_arr[0]) === Number(b_arr[0]) ? Number(a_arr[1]) - Number(b_arr[1]) : Number(a_arr[0]) - Number(b_arr[0])
}

function start_loader () {
  log('=== Starting Exploit Mod v2.0 by Phreaker56 ===')
  log('Vue After Free v2.0 - Lite')
  log('Firmware Version: ' + FW_VERSION)
  cleanUI()

  if (compare_version(FW_VERSION, '7.00') < 0 || compare_version(FW_VERSION, '13.00') > 0) {
    throw new Error('Unsupported FW: ' + FW_VERSION)
  }

  if (checkJailbroken()) {
    utils.notify('Already Jailbroken!')
    return
  }

  if (compare_version(FW_VERSION, '7.00') >= 0 && compare_version(FW_VERSION, '12.02') <= 0) {
    lapse()
    waitUntil(checkJailbroken, 500, 5000, function (err) { if (err) throw err })
  } else if (compare_version(FW_VERSION, '12.50') >= 0 && compare_version(FW_VERSION, '13.00') <= 0) {
    netctrl_exploit()
  }
}

start_loader()
