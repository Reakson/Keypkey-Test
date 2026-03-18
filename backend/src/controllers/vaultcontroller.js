import { pool } from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';
import { encryptToBundle, decryptFromBundle } from '../utils/crypto.js';

// List items for current user
export async function listVault(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT
         LOWER(CONCAT_WS('-',
           SUBSTR(HEX(vault_id), 1, 8),
           SUBSTR(HEX(vault_id), 9, 4),
           SUBSTR(HEX(vault_id), 13, 4),
           SUBSTR(HEX(vault_id), 17, 4),
           SUBSTR(HEX(vault_id), 21)
         )) AS id,
         website,
         username,
         created_at,
         updated_at
       FROM vault
       WHERE user_id = UNHEX(REPLACE(?, '-', ''))
       ORDER BY created_at DESC`,
      [req.user.sub]
    );
    return res.json(rows);
  } catch (e) {
    console.error('LIST VAULT ERROR:', e);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

export async function addVault(req, res) {
  const { website, username, password } = req.body;
  if (!website || !username || !password) {
    return res.status(400).json({ error: 'website, username, password are required' });
  }
  try {
    const vaultId = uuidv4();
    const bundle = encryptToBundle(password);

    await pool.query(
      `INSERT INTO vault
         (vault_id, user_id, username, password_encrypted, website, created_at, updated_at)
       VALUES
         (UNHEX(REPLACE(?, '-', '')), UNHEX(REPLACE(?, '-', '')), ?, ?, ?, NOW(6), NOW(6))`,
      [vaultId, req.user.sub, username, bundle, website]
    );

    return res.status(201).json({ id: vaultId });
  } catch (e) {
    console.error('ADD VAULT ERROR:', e);
    if (e?.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'This website + username already exists in your vault' });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
}

export async function updateVault(req, res) {
  const { id } = req.params;
  const { website, username, password } = req.body;

  try {
    const sets = [];
    const vals = [];

    if (website) { sets.push('website = ?'); vals.push(website); }
    if (username) { sets.push('username = ?'); vals.push(username); }
    if (password) { sets.push('password_encrypted = ?'); vals.push(encryptToBundle(password)); }

    if (!sets.length) return res.status(400).json({ error: 'Nothing to update' });

    vals.push(req.user.sub, id);

    await pool.query(
      `UPDATE vault
         SET ${sets.join(', ')}, updated_at = NOW(6)
       WHERE user_id = UNHEX(REPLACE(?, '-', ''))
         AND vault_id = UNHEX(REPLACE(?, '-', ''))`,
      vals
    );

    return res.status(204).end();
  } catch (e) {
    console.error('UPDATE VAULT ERROR:', e);
    if (e?.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'This website + username already exists in your vault' });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
}

export async function deleteVault(req, res) {
  const { id } = req.params;
  try {
    await pool.query(
      `DELETE FROM vault
         WHERE user_id = UNHEX(REPLACE(?, '-', ''))
           AND vault_id = UNHEX(REPLACE(?, '-', ''))`,
      [req.user.sub, id]
    );
    return res.status(204).end();
  } catch (e) {
    console.error('DELETE VAULT ERROR:', e);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

export async function revealPassword(req, res) {
  const { id } = req.params;
  try {
    const [rows] = await pool.query(
      `SELECT password_encrypted
         FROM vault
        WHERE user_id = UNHEX(REPLACE(?, '-', ''))
          AND vault_id = UNHEX(REPLACE(?, '-', ''))
        LIMIT 1`,
      [req.user.sub, id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Not found' });

    // BLOB -> string before decrypt
    const encrypted = rows[0].password_encrypted.toString();
    const plain = decryptFromBundle(encrypted);
    return res.json({ password: plain });
  } catch (e) {
    console.error('REVEAL VAULT ERROR:', e);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
