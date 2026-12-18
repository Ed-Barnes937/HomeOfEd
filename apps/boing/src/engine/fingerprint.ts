const FNV_OFFSET = 0x811c9dc5
const FNV_PRIME = 0x01000193

export class FingerprintHasher {
  #hash = FNV_OFFSET
  readonly #floatBytes = new DataView(new ArrayBuffer(8))

  word(value: number): this {
    let word = value >>> 0
    for (let byte = 0; byte < 4; byte++) {
      this.#hash = Math.imul(this.#hash ^ (word & 0xff), FNV_PRIME) >>> 0
      word >>>= 8
    }
    return this
  }

  float(value: number): this {
    this.#floatBytes.setFloat64(0, value, true)
    return this.word(this.#floatBytes.getUint32(0, true)).word(this.#floatBytes.getUint32(4, true))
  }

  bigint(value: bigint): this {
    return this.word(Number(value & 0xffffffffn)).word(Number((value >> 32n) & 0xffffffffn))
  }

  digest(): string {
    return this.#hash.toString(16).padStart(8, '0')
  }
}
