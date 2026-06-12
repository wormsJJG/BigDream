function createOfflineEntitlementStorage({ filePath, safeStorage, fs, path, os, crypto }) {
  if (!filePath) throw new Error('offlineEntitlementStorage: filePath is required');
  if (!safeStorage) throw new Error('offlineEntitlementStorage: safeStorage is required');
  if (!fs) throw new Error('offlineEntitlementStorage: fs is required');
  if (!path) throw new Error('offlineEntitlementStorage: path is required');
  if (!os) throw new Error('offlineEntitlementStorage: os is required');
  if (!crypto) throw new Error('offlineEntitlementStorage: crypto is required');

  const KDF_ITERATIONS = 120000;
  const KDF_DIGEST = 'sha256';

  function getPcId() {
    const raw = [
      os.hostname(),
      os.userInfo?.().username,
      process.env.COMPUTERNAME,
      process.env.USERDOMAIN
    ].filter(Boolean).join('|');
    return crypto.createHash('sha256').update(raw).digest('hex');
  }

  function assertEncryptionReady() {
    if (!safeStorage.isEncryptionAvailable()) {
      throw new Error('LOCAL_ENCRYPTION_UNAVAILABLE');
    }
  }

  function hashPassword(password, salt) {
    return crypto
      .pbkdf2Sync(String(password || ''), salt, KDF_ITERATIONS, 32, KDF_DIGEST)
      .toString('base64');
  }

  function readRecord() {
    assertEncryptionReady();
    if (!fs.existsSync(filePath)) return null;
    const wrapped = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const encrypted = Buffer.from(String(wrapped.encrypted || ''), 'base64');
    const json = safeStorage.decryptString(encrypted);
    return JSON.parse(json);
  }

  function writeRecord(record) {
    assertEncryptionReady();
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    const encrypted = safeStorage.encryptString(JSON.stringify(record)).toString('base64');
    const tmpPath = `${filePath}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify({
      version: 1,
      encrypted,
      updatedAt: new Date().toISOString()
    }, null, 2), 'utf8');
    fs.renameSync(tmpPath, filePath);
  }

  function save(payload) {
    assertEncryptionReady();
    const now = new Date().toISOString();
    const salt = crypto.randomBytes(16).toString('base64');
    const pcId = getPcId();

    const record = {
      version: 1,
      pcId,
      uid: String(payload?.uid || ''),
      loginId: String(payload?.loginId || ''),
      email: String(payload?.email || ''),
      role: String(payload?.role || 'user'),
      agencyName: String(payload?.agencyName || '업체명 없음'),
      quota: Math.max(0, Number(payload?.quota || 0)),
      androidTargetMinutes: Number(payload?.androidTargetMinutes || 0),
      iosProgressMode: String(payload?.iosProgressMode || 'real'),
      passwordSalt: salt,
      passwordHash: hashPassword(payload?.password || '', salt),
      createdAt: payload?.createdAt || now,
      updatedAt: now,
      lastConsumedAt: payload?.lastConsumedAt || null,
      pendingConsumed: Math.max(0, Number(payload?.pendingConsumed || 0)),
      lastSyncedAt: payload?.lastSyncedAt || now
    };

    writeRecord(record);
    return {
      success: true,
      uid: record.uid,
      loginId: record.loginId,
      quota: record.quota,
      pcId
    };
  }

  function load({ loginId, password }) {
    const record = readRecord();
    if (!record) return { success: false, code: 'NO_OFFLINE_ENTITLEMENT' };

    if (record.pcId !== getPcId()) {
      return { success: false, code: 'PC_MISMATCH' };
    }

    if (String(record.loginId || '') !== String(loginId || '')) {
      return { success: false, code: 'ACCOUNT_MISMATCH' };
    }

    const passwordHash = hashPassword(password || '', record.passwordSalt || '');
    if (passwordHash !== record.passwordHash) {
      return { success: false, code: 'PASSWORD_MISMATCH' };
    }

    return {
      success: true,
      entitlement: {
        uid: record.uid,
        loginId: record.loginId,
        email: record.email,
        role: record.role,
        agencyName: record.agencyName,
        quota: Math.max(0, Number(record.quota || 0)),
        pendingConsumed: Math.max(0, Number(record.pendingConsumed || 0)),
        androidTargetMinutes: Number(record.androidTargetMinutes || 0),
        iosProgressMode: record.iosProgressMode || 'real',
        updatedAt: record.updatedAt
      }
    };
  }

  function consume({ uid, reason }) {
    const record = readRecord();
    if (!record) return { success: false, code: 'NO_OFFLINE_ENTITLEMENT' };
    if (record.pcId !== getPcId()) return { success: false, code: 'PC_MISMATCH' };
    if (uid && String(record.uid || '') !== String(uid)) return { success: false, code: 'ACCOUNT_MISMATCH' };

    const quota = Math.max(0, Number(record.quota || 0));
    if (quota <= 0) return { success: false, code: 'NO_QUOTA' };

    record.quota = quota - 1;
    record.pendingConsumed = Math.max(0, Number(record.pendingConsumed || 0)) + 1;
    record.lastConsumedAt = new Date().toISOString();
    record.lastConsumeReason = String(reason || 'scan-completed').slice(0, 120);
    record.updatedAt = new Date().toISOString();
    writeRecord(record);

    return {
      success: true,
      quota: record.quota,
      pendingConsumed: record.pendingConsumed,
      consumedAt: record.lastConsumedAt
    };
  }

  function clear() {
    try {
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }

  return { save, load, consume, clear, getPcId };
}

module.exports = { createOfflineEntitlementStorage };
