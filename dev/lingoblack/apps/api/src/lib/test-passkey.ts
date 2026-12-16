/// <reference types="node" />
import { createHash } from "node:crypto"

/**
 * A software authenticator for tests (#107): makes a P-256 passkey and signs
 * with it the way a browser's WebAuthn would, with "none" attestation.
 */

type CborValue = number | string | Uint8Array | Map<number | string, CborValue>

function head(major: number, length: number): number[] {
  if (length < 24) return [(major << 5) | length]
  if (length < 0x100) return [(major << 5) | 24, length]
  return [(major << 5) | 25, length >> 8, length & 0xff]
}

/** Just enough CBOR for an attestation object and a COSE key. */
function cbor(value: CborValue): number[] {
  if (typeof value === "number") {
    return value >= 0 ? head(0, value) : head(1, -1 - value)
  }
  if (typeof value === "string") {
    const bytes = new TextEncoder().encode(value)
    return [...head(3, bytes.length), ...bytes]
  }
  if (value instanceof Uint8Array) return [...head(2, value.length), ...value]
  const entries = [...value.entries()].flatMap(([key, item]) => [
    ...cbor(key),
    ...cbor(item),
  ])
  return [...head(5, value.size), ...entries]
}

const sha256 = (data: Uint8Array | string): Uint8Array =>
  new Uint8Array(createHash("sha256").update(data).digest())

const b64url = (bytes: Uint8Array): string =>
  Buffer.from(bytes).toString("base64url")

function concat(...parts: Uint8Array[]): Uint8Array {
  return new Uint8Array(parts.flatMap((part) => [...part]))
}

function counter(count: number): Uint8Array {
  const bytes = new Uint8Array(4)
  new DataView(bytes.buffer).setUint32(0, count)
  return bytes
}

/** WebCrypto signs ECDSA as r‖s; WebAuthn wants it DER-encoded. */
function derSignature(raw: Uint8Array): Uint8Array {
  const integer = (bytes: Uint8Array): number[] => {
    let start = 0
    while (start < bytes.length - 1 && bytes[start] === 0) start += 1
    const trimmed = [...bytes.slice(start)]
    const padded = (trimmed[0] ?? 0) >= 0x80 ? [0, ...trimmed] : trimmed
    return [0x02, padded.length, ...padded]
  }
  const body = [...integer(raw.slice(0, 32)), ...integer(raw.slice(32))]
  return new Uint8Array([0x30, body.length, ...body])
}

// User present, user verified; attested credential data follows when set.
const UP_UV = 0x01 | 0x04
const ATTESTED = 0x40

export type TestPasskey = {
  register: (
    options: { challenge: string; rp: { id: string } },
    origin: string
  ) => Promise<object>
  signIn: (
    options: { challenge: string; rpId?: string },
    origin: string,
    userHandle: string
  ) => Promise<object>
}

export async function makeTestPasskey(): Promise<TestPasskey> {
  // The Workers types widen both answers; these are what P-256 and "jwk" give.
  const keys = (await crypto.subtle.generateKey(
    { name: "ECDSA", namedCurve: "P-256" },
    true,
    ["sign", "verify"]
  )) as CryptoKeyPair
  const jwk = (await crypto.subtle.exportKey(
    "jwk",
    keys.publicKey
  )) as JsonWebKey
  const credentialId = crypto.getRandomValues(new Uint8Array(16))
  const id = b64url(credentialId)
  let signCount = 0

  const clientData = (
    type: string,
    challenge: string,
    origin: string
  ): Uint8Array =>
    new TextEncoder().encode(
      JSON.stringify({ type, challenge, origin, crossOrigin: false })
    )

  return {
    register: async (options, origin) => {
      const coseKey = new Map<number, CborValue>([
        [1, 2],
        [3, -7],
        [-1, 1],
        [-2, new Uint8Array(Buffer.from(jwk.x ?? "", "base64url"))],
        [-3, new Uint8Array(Buffer.from(jwk.y ?? "", "base64url"))],
      ])
      const authData = concat(
        sha256(options.rp.id),
        new Uint8Array([UP_UV | ATTESTED]),
        counter(signCount),
        new Uint8Array(16),
        new Uint8Array([0, credentialId.length]),
        credentialId,
        new Uint8Array(cbor(coseKey))
      )
      const attestation = new Map<string, CborValue>([
        ["fmt", "none"],
        ["attStmt", new Map()],
        ["authData", authData],
      ])
      return {
        id,
        rawId: id,
        type: "public-key",
        response: {
          clientDataJSON: b64url(
            clientData("webauthn.create", options.challenge, origin)
          ),
          attestationObject: b64url(new Uint8Array(cbor(attestation))),
          transports: ["internal"],
        },
        clientExtensionResults: {},
        authenticatorAttachment: "platform",
      }
    },
    signIn: async (options, origin, userHandle) => {
      signCount += 1
      const authData = concat(
        sha256(options.rpId ?? "localhost"),
        new Uint8Array([UP_UV]),
        counter(signCount)
      )
      const data = clientData("webauthn.get", options.challenge, origin)
      const raw = await crypto.subtle.sign(
        { name: "ECDSA", hash: "SHA-256" },
        keys.privateKey,
        concat(authData, sha256(data))
      )
      return {
        id,
        rawId: id,
        type: "public-key",
        response: {
          clientDataJSON: b64url(data),
          authenticatorData: b64url(authData),
          signature: b64url(derSignature(new Uint8Array(raw))),
          userHandle,
        },
        clientExtensionResults: {},
        authenticatorAttachment: "platform",
      }
    },
  }
}
