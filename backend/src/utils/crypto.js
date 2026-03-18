import crypto from 'crypto';

function getKey() {
  const key = Buffer.from(process.env.VAULT_MASTER_KEY || '', 'base64');
  if (key.length !== 32) {
    throw new Error('VAULT_MASTER_KEY must be 32 bytes when base64-decoded.');
  }
  return key;
}

// Store AES-GCM result in ONE column as a JSON bundle
export function encryptToBundle(plain) {
  const key = getKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return JSON.stringify({
    alg: 'aes-256-gcm',
    iv: iv.toString('base64'),
    tag: tag.toString('base64'),
    ct: ciphertext.toString('base64')
  });
}

export function decryptFromBundle(bundleString) {
  const { alg, iv, tag, ct } = JSON.parse(bundleString);
  if (alg !== 'aes-256-gcm') throw new Error('Unsupported algorithm');
  const key = getKey();
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(iv, 'base64'));
  decipher.setAuthTag(Buffer.from(tag, 'base64'));
  const plain = Buffer.concat([
    decipher.update(Buffer.from(ct, 'base64')),
    decipher.final()
  ]);
  return plain.toString('utf8');
}