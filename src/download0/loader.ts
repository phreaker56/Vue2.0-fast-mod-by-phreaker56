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

jsmaf.setInterval(function () {
  const ch = jsmaf.root.children
  let c = 0
  for (let i = 0; i < ch.length; i++) {
    const el = ch[i] as { background?: string; color?: string; text?: string; visible?: boolean }
    if (!el) continue
    if (el.background) el.background = '#000000'
    if (typeof el.text === 'string' && el.text.length > 0) {
      if (el.text.indexOf('Credits') !== -1 || el.text.indexOf('ufm42') !== -1 || el.text.indexOf('c0w') !== -1 || el.text.indexOf('Select') !== -1 || el.text.indexOf('Lite') === 23) {
        el.visible = false
      } else if (el.text.indexOf('Phreaker56') !== -1) {
        el.color = '#00FF00'
      } else if (el.text.indexOf('Vue After Free v2.0 - Lite') === 0) {
        el.color = '#FFFFFF'
      } else {
        el.color = RB[c % RB.length]!
        c++
      }
    }
  }
}, 50)

function write64 (addr: BigInt, val: BigInt | number) {
  mem.view(addr).setBigInt(0, new BigInt(val), true)
}

function read8 (addr: BigInt) {
  return mem.view(addr).getUint8(0)
}

function get_fwversion () {
  const buf = mem.malloc(0x8)
  const size = mem.malloc(0x8)
  write64(size, 0x8)
  if (sysctlbyname('kern.sdk_version', buf, size, 0, 0)) {
    const b1 = Number(read8(buf.add(2)))
    const b2 = Number(read8(buf.add(3)))
    return b2.toString(16) + '.' + b1.toString(16).padStart(2, '0')
  }
  return null
}

const FW_VERSION: string | null = get_fwversion()

if (FW_VERSION === null) {
  error('ERROR: FW')
  throw new Error('Failed to determine FW version')
}

const compare_version = (a: string, b: string) => {
  const a_arr = a.split('.')
  const amaj = Number(a_arr[0])
  const amin = Number(a_arr[1])
  const b_arr = b.split('.')
  const bmaj = Number(b_arr[0])
  const bmin = Number(b_arr[1])
  return amaj === bmaj ? amin - bmin : amaj - bmaj
}

function start_loader () {
  log('Starting Exploit Mod v2.0 by Phreaker56')
  log('Vue After Free v2.0 - Lite')
  log('Firmware Version: ' + FW_VERSION)

  if (compare_version(FW_VERSION, '7.00') < 0 || compare_version(FW_VERSION, '13.00') > 0) {
    throw new Error('Unsupported firmware: ' + FW_VERSION)
  }

  if (checkJailbroken()) {
    utils.notify('Already Jailbroken!')
    return
  }

  if (compare_version(FW_VERSION, '7.00') >= 0 && compare_version(FW_VERSION, '12.02') <= 0) {
    lapse()
    waitUntil(checkJailbroken, 500, 5000, function (err) {
      if (err) throw err
    })
  } else if (compare_version(FW_VERSION, '12.50') >= 0 && compare_version(FW_VERSION, '13.00') <= 0) {
    netctrl_exploit()
  }
}

start_loader()
