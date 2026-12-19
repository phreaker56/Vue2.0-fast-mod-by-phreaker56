import { libc_addr } from 'download0/userland'
import { mem, BigInt, utils } from 'download0/types'
import { sysctlbyname } from 'download0/kernel'
import { lapse } from 'download0/lapse'
import { netctrl_exploit } from 'download0/netctrl_c0w_twins'
import { start_ftp_server } from 'download0/ftp-server'
import { checkJailbroken } from 'download0/check-jailbroken'

if (typeof libc_addr === 'undefined') {
  include('userland.js')
}
include('binloader.js')
include('kernel.js')
include('lapse.js')
include('netctrl_c0w_twins.js')
include('check-jailbroken.js')
include('ftp-server.js')

function write64 (addr: BigInt, val: BigInt | number) {
  mem.view(addr).setBigInt(0, new BigInt(val), true)
}

function read8 (addr: BigInt) {
  return mem.view(addr).getUint8(0)
}

function malloc (size: number) {
  return mem.malloc(size)
}

function get_fwversion () {
  const buf = malloc(0x8)
  const size = malloc(0x8)
  write64(size, 0x8)
  if (sysctlbyname('kern.sdk_version', buf, size, 0, 0)) {
    const byte1 = Number(read8(buf.add(2)))
    const byte2 = Number(read8(buf.add(3)))
    return byte2.toString(16) + '.' + byte1.toString(16).padStart(2, '0')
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

function timeoutExploitAsync (chosenMethod: string) {
  const max_wait_seconds = chosenMethod === 'lapse' ? 5 : 10
  const timeoutMs = max_wait_seconds * 1000

  waitUntil(checkJailbroken, 500, timeoutMs, function (err) {
    if (err) {
      error('ERROR: Timeout')
      throw err
    }
  })
}

function start_loader () {
  if (compare_version(FW_VERSION, '7.00') < 0 || compare_version(FW_VERSION, '13.00') > 0) {
    throw new Error('Unsupported firmware: ' + FW_VERSION)
  }

  jsmaf._onKeyUp = function (keyCode: number) {
    if (keyCode === 15) {
      log('FTP Server...')
      start_ftp_server()
    }
  }

  if (checkJailbroken()) {
    utils.notify('Already Jailbroken!')
    log('PS4 Exploit - Active')
    return
  }

  log('PS4 Exploit')

  if (compare_version(FW_VERSION, '7.00') >= 0 && compare_version(FW_VERSION, '12.02') <= 0) {
    lapse()
    timeoutExploitAsync('lapse')
  } else if (compare_version(FW_VERSION, '12.50') >= 0 && compare_version(FW_VERSION, '13.00') <= 0) {
    netctrl_exploit()
  }
}

start_loader()
