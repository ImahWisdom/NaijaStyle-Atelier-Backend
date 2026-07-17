import crypto from 'crypto'

const PAYSTACK_BASE = 'https://api.paystack.co'

export interface PaystackVerifyResult {
  success: boolean
  status: string
  amountKobo: number
  email: string
  reference: string
  metadata: any
  raw: any
}

/**
 * Asks Paystack directly whether a transaction actually succeeded.
 * This is the source of truth — never trust the frontend's own "it worked" callback.
 */
export async function verifyPaystackTransaction(reference: string): Promise<PaystackVerifyResult> {
  const secret = process.env.PAYSTACK_SECRET_KEY
  if (!secret) throw new Error('PAYSTACK_SECRET_KEY is not set on the server.')

  const res = await fetch(`${PAYSTACK_BASE}/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${secret}` },
  })
  const json: any = await res.json()

  if (!res.ok || !json?.data) {
    throw new Error(json?.message || 'Failed to verify transaction with Paystack.')
  }

  const data = json.data
  return {
    success: data.status === 'success',
    status: data.status,
    amountKobo: data.amount,
    email: data.customer?.email,
    reference: data.reference,
    metadata: data.metadata || {},
    raw: data,
  }
}

/**
 * Validates that a webhook request genuinely came from Paystack, using the
 * HMAC-SHA512 signature Paystack sends in the 'x-paystack-signature' header,
 * computed over the raw (unparsed) request body.
 */
export function isValidPaystackSignature(rawBody: Buffer, signatureHeader?: string): boolean {
  const secret = process.env.PAYSTACK_SECRET_KEY
  if (!secret || !signatureHeader) return false
  const hash = crypto.createHmac('sha512', secret).update(rawBody).digest('hex')
  return hash === signatureHeader
}
