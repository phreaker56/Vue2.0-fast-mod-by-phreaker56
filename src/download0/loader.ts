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

const RAINBOW_COLORS = [
  '#FF0000',
  '#FF7F00',
  '#FFFF00',
  '#00FF00',
  '#00FFFF',
  '#0080FF',
  '#FF00FF'
]

let lineY = 50
let rainbowIdx = 0

function initCustomUI () {
  jsmaf.root.children.length = 0

  const bg = new Image({
    url: '',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    visible: true
  })
  bg.background = '#000000'
  bg.color = '#000000'
  jsmaf.root.children.push(bg)

  new Style({ name: 'hackerTitle', color: '#00FF00', size: 32 })
  new Style({ name: 'liteSub', color: '#FFFFFF', size: 26 })
  for (let i = 0; i < RAINBOW_COLORS.length; i++) {
    new Style({ name: 'rb_' + i, color: RAINBOW_COLORS[i]!, size: 24 })
  }

  const titleText = new jsmaf.Text({
    x: 60,
    y: lineY,
    text: 'Starting Exploit Mod v2.0 by Phreaker56',
    color: '#00FF00',
    fontSize: 32,
    style: 'hackerTitle'
  })
  jsmaf.root.children.push(titleText)
  lineY += 48

  const subText = new jsmaf.Text({
    x: 60,
    y: lineY,
    text: 'Vue After Free v2.0 - Lite',
    color: '#FFFFFF',
    fontSize: 26,
    style: 'liteSub'
  })
  jsmaf.root.children.push(subText)
  lineY += 52
}

initCustomUI()

;(globalThis as unknown as { log: (msg: string) => void }).log = function (message: string) {
  if (!message) {
    lineY += 20
    return
  }
  const color = RAINBOW_COLORS[rainbowIdx % RAINBOW_COLORS.length]!
  const styleName = 'rb_' + (rainbowIdx % RAINBOW_COLORS.length)
  rainbowIdx++

  const line = new jsmaf.Text({
    x: 60,
    y: lineY,
    text: String(message),
    color: color,
    fontSize: 24,
    style: styleName
  })
  jsmaf.root.children.push(line)
  lineY += 34
}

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

  if (checkJailbroken()) {
    utils.notify('Already Jailbroken!')
    return
  }

  if (compare_version(FW_VERSION, '7.00') >= 0 && compare_version(FW_VERSION, '12.02') <= 0) {
    lapse()
    timeoutExploitAsync('lapse')
  } else if (compare_version(FW_VERSION, '12.50') >= 0 && compare_version(FW_VERSION, '13.00') <= 0) {
    netctrl_exploit()
  }
}

start_loader()
