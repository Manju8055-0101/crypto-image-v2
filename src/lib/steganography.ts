/**
 * LSB (Least Significant Bit) steganography for images.
 * Embeds and extracts UTF-8 text in image pixel data with optional password.
 * Works with ImageData (canvas); callers handle file load/save.
 */

const BITS_PER_CHANNEL = 2

function textToBits(text: string): number[] {
  const bytes = new TextEncoder().encode(text)
  const bits: number[] = []
  for (let i = 0; i < bytes.length; i++) {
    for (let b = 7; b >= 0; b--) {
      bits.push((bytes[i]! >> b) & 1)
    }
  }
  return bits
}

function bitsToText(bits: number[]): string {
  const bytes: number[] = []
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0
    for (let j = 0; j < 8 && i + j < bits.length; j++) {
      byte = (byte << 1) | (bits[i + j] ?? 0)
    }
    bytes.push(byte)
  }
  return new TextDecoder().decode(new Uint8Array(bytes))
}

function simpleHash(password: string): number[] {
  let h = 0
  const str = password || 'default'
  for (let i = 0; i < str.length; i++) {
    h = (h << 5) - h + str.charCodeAt(i)
    h |= 0
  }
  const out: number[] = []
  for (let i = 0; i < 32; i++) {
    h = (h * 1103515245 + 12345) >>> 0
    out.push(h % 256)
  }
  return out
}

function xorBits(bits: number[], keyBytes: number[]): number[] {
  const keyBits: number[] = []
  for (let i = 0; i < keyBytes.length; i++) {
    for (let b = 7; b >= 0; b--) {
      keyBits.push((keyBytes[i]! >> b) & 1)
    }
  }
  return bits.map((b, i) => (b ^ (keyBits[i % keyBits.length] ?? 0)) as 0 | 1)
}

/** Encode message length (32 bits, big-endian) + message bits. */
function encodePayload(message: string): number[] {
  const bits = textToBits(message)
  const len = bits.length
  const headerBits: number[] = []
  for (let i = 0; i < 32; i++) {
    headerBits.push((len >> (31 - i)) & 1)
  }
  return [...headerBits, ...bits]
}

function decodePayload(allBits: number[]): { message: string; consumed: number } | null {
  if (allBits.length < 32) return null
  const headerBits = allBits.slice(0, 32)
  let len = 0
  for (let i = 0; i < 32; i++) {
    len = (len << 1) | (headerBits[i] ?? 0)
  }
  if (len <= 0 || len > 10_000_000) return null
  const needed = 32 + len
  if (allBits.length < needed) return null
  const messageBits = allBits.slice(32, needed)
  const message = bitsToText(messageBits)
  return { message, consumed: needed }
}

/** Get number of bits we can store (each channel stores BITS_PER_CHANNEL bits). */
function capacity(data: ImageData): number {
  return (data.width * data.height * 4 * BITS_PER_CHANNEL)
}

/** Embed bits into image LSBs. Modifies data in place. */
function embedBits(data: ImageData, bits: number[]): void {
  const mask = (1 << BITS_PER_CHANNEL) - 1
  let idx = 0
  for (let i = 0; i < data.data.length && idx < bits.length; i++) {
    const clear = data.data[i]! & ~(mask << (8 - BITS_PER_CHANNEL))
    let val = 0
    for (let b = 0; b < BITS_PER_CHANNEL && idx < bits.length; b++) {
      val |= (bits[idx] ?? 0) << (BITS_PER_CHANNEL - 1 - b)
      idx++
    }
    data.data[i] = clear | (val << (8 - BITS_PER_CHANNEL))
  }
}

/** Extract bits from image LSBs. */
function extractBits(data: ImageData, count: number): number[] {
  const bits: number[] = []
  const mask = (1 << BITS_PER_CHANNEL) - 1
  for (let i = 0; i < data.data.length && bits.length < count; i++) {
    const val = (data.data[i]! >> (8 - BITS_PER_CHANNEL)) & mask
    for (let b = BITS_PER_CHANNEL - 1; b >= 0; b--) {
      bits.push((val >> b) & 1)
      if (bits.length >= count) break
    }
  }
  return bits
}

export interface EncodeResult {
  success: boolean
  error?: string
}

export interface DecodeResult {
  success: boolean
  message?: string
  error?: string
}

/**
 * Encode a message into ImageData using LSB. Optional password XORs the payload.
 */
export function encodeLSB(
  data: ImageData,
  message: string,
  password: string = ''
): EncodeResult {
  let bits = encodePayload(message)
  if (password) {
    const keyBytes = simpleHash(password)
    bits = xorBits(bits, keyBytes)
  }
  const cap = capacity(data)
  if (bits.length > cap) {
    return { success: false, error: 'Message too long for this image.' }
  }
  embedBits(data, bits)
  return { success: true }
}

/**
 * Decode message from ImageData. Use same password as encode.
 */
export function decodeLSB(
  data: ImageData,
  password: string = ''
): DecodeResult {
  const cap = capacity(data)
  const rawBits = extractBits(data, Math.min(cap, 32 + 10_000_000 * 8))
  let bits = rawBits
  if (password) {
    bits = xorBits(rawBits, simpleHash(password))
  }
  const result = decodePayload(bits)
  if (!result) {
    return { success: false, error: 'No valid message or wrong password.' }
  }
  return { success: true, message: result.message }
}

export function getMaxMessageLength(data: ImageData): number {
  const cap = capacity(data)
  const headerBits = 32
  return Math.floor((cap - headerBits) / 8)
}
