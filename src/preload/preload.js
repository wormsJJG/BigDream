// src/preload/preload.js
// Security-first preload: expose ONLY whitelisted APIs.

const { contextBridge, ipcRenderer } = require('electron');
const IPC = require('../shared/ipcChannels');

console.log('--- preload.js: 로드됨 ---');

// ✅ Structured API (recommended)
const bdScanner = {
    auth: {
        login: (email, password) => ipcRenderer.invoke(IPC.AUTH.LOGIN, { email, password }),
        logout: () => ipcRenderer.invoke(IPC.AUTH.LOGOUT),
        createUser: (email, password) => ipcRenderer.invoke(IPC.AUTH.CREATE_USER, { email, password })
    },
    app: {
        forceWindowReset: () => ipcRenderer.invoke(IPC.APP.FORCE_WINDOW_RESET),
        checkForUpdate: (currentVersion) => ipcRenderer.invoke(IPC.APP.CHECK_FOR_UPDATE, currentVersion),
        saveScanResult: (data) => ipcRenderer.invoke(IPC.APP.SAVE_SCAN_RESULT, data),
        saveLoginInfo: (data) => ipcRenderer.invoke(IPC.APP.SAVE_LOGIN_INFO, data),
        getLoginInfo: () => ipcRenderer.invoke(IPC.APP.GET_LOGIN_INFO),
        appendAuditLog: (payload) => ipcRenderer.invoke(IPC.APP.APPEND_AUDIT_LOG, payload),
        getOfflinePcId: () => ipcRenderer.invoke(IPC.APP.GET_OFFLINE_PC_ID),
        saveOfflineEntitlement: (payload) => ipcRenderer.invoke(IPC.APP.SAVE_OFFLINE_ENTITLEMENT, payload),
        loadOfflineEntitlement: (payload) => ipcRenderer.invoke(IPC.APP.LOAD_OFFLINE_ENTITLEMENT, payload),
        consumeOfflineQuota: (payload) => ipcRenderer.invoke(IPC.APP.CONSUME_OFFLINE_QUOTA, payload),
        clearOfflineEntitlement: () => ipcRenderer.invoke(IPC.APP.CLEAR_OFFLINE_ENTITLEMENT),
        readTextFile: (relativePath) => ipcRenderer.invoke(IPC.APP.READ_TEXT_FILE, { relativePath }),
        onUpdateStart: (callback) => ipcRenderer.on(IPC.EVENTS.UPDATE_START, (event, version) => callback(version)),
        onUpdateProgress: (callback) => ipcRenderer.on(IPC.EVENTS.UPDATE_PROGRESS, (event, data) => callback(data)),
        onUpdateError: (callback) => ipcRenderer.on(IPC.EVENTS.UPDATE_ERROR, (event, msg) => callback(msg))
    },
    android: {
        checkDeviceConnection: () => ipcRenderer.invoke(IPC.ANDROID.CHECK_DEVICE_CONNECTION),
        runScan: () => ipcRenderer.invoke(IPC.ANDROID.RUN_SCAN),
        openScanFile: () => ipcRenderer.invoke(IPC.ANDROID.OPEN_SCAN_FILE),
        getAppData: (packageName) => ipcRenderer.invoke(IPC.ANDROID.GET_APP_DATA, packageName),
        uninstallApp: (packageName) => ipcRenderer.invoke(IPC.ANDROID.UNINSTALL_APP, packageName),
        neutralizeApp: (pkg, perms) => ipcRenderer.invoke(IPC.ANDROID.NEUTRALIZE_APP, pkg, perms),
        getGrantedPermissions: (pkg) => ipcRenderer.invoke('get-granted-permissions', pkg),
        deleteApkFile: (data) => ipcRenderer.invoke(IPC.ANDROID.DELETE_APK_FILE, data),
        autoPushReportToAndroid: () => ipcRenderer.invoke(IPC.ANDROID.AUTO_PUSH_REPORT),
        startFullScan: () => ipcRenderer.invoke(IPC.ANDROID.START_FULL_SCAN),
        getDashboardData: () => ipcRenderer.invoke(IPC.ANDROID.GET_DASHBOARD_DATA),

        // Live dashboard: battery/mem/temp/top/spec (Android only)
        getDashboardData: (payload = {}) => ipcRenderer.invoke(IPC.ANDROID.GET_DASHBOARD_DATA, payload),
        getDeviceSecurityStatus: (payload = {}) => ipcRenderer.invoke(IPC.ANDROID.GET_DEVICE_SECURITY_STATUS, payload),
        performDeviceSecurityAction: (payload = {}) => ipcRenderer.invoke(IPC.ANDROID.PERFORM_DEVICE_SECURITY_ACTION, payload)
    },
    firestore: {
        call: (payload) => ipcRenderer.invoke(IPC.FIRESTORE.CALL, payload)
    },
    ios: {
        checkConnection: () => ipcRenderer.invoke(IPC.IOS.CHECK_CONNECTION),
        runScan: (udid, options = {}) => ipcRenderer.invoke(IPC.IOS.RUN_SCAN, udid, options),
        deleteBackup: (udid) => ipcRenderer.invoke(IPC.IOS.DELETE_BACKUP, udid),
        finalizeBackupSession: (udid, payload = {}) => ipcRenderer.invoke(IPC.IOS.FINALIZE_BACKUP_SESSION, udid, payload),
        exportReportPdf: (payload = {}) => ipcRenderer.invoke(IPC.IOS.EXPORT_REPORT_PDF, payload),
        onProgress: (callback) => {
            const handler = (_event, payload) => {
                try { callback(payload); } catch (_e) { }
            };
            ipcRenderer.on('ios-scan-progress', handler);
            return () => ipcRenderer.removeListener('ios-scan-progress', handler);
        }
    }
};

// ✅ Backward-compatible API (do NOT remove yet)
// Existing renderer code uses window.electronAPI.*
const electronAPI = {
    checkDeviceConnection: bdScanner.android.checkDeviceConnection,
    runScan: bdScanner.android.runScan,
    openScanFile: bdScanner.android.openScanFile,
    forceWindowReset: bdScanner.app.forceWindowReset,
    getAppData: bdScanner.android.getAppData,
    uninstallApp: bdScanner.android.uninstallApp,
    neutralizeApp: bdScanner.android.neutralizeApp,
    getGrantedPermissions: bdScanner.android.getGrantedPermissions,
    checkIosConnection: bdScanner.ios.checkConnection,
    runIosScan: bdScanner.ios.runScan,
    deleteIosBackup: bdScanner.ios.deleteBackup,
    finalizeIosBackupSession: bdScanner.ios.finalizeBackupSession,
    exportIosReportPdf: bdScanner.ios.exportReportPdf,
    onIosScanProgress: bdScanner.ios.onProgress,
    deleteApkFile: bdScanner.android.deleteApkFile,
    saveScanResult: bdScanner.app.saveScanResult,
    checkForUpdate: bdScanner.app.checkForUpdate,
    saveLoginInfo: bdScanner.app.saveLoginInfo,
    getLoginInfo: bdScanner.app.getLoginInfo,
    appendAuditLog: bdScanner.app.appendAuditLog,
    getOfflinePcId: bdScanner.app.getOfflinePcId,
    saveOfflineEntitlement: bdScanner.app.saveOfflineEntitlement,
    loadOfflineEntitlement: bdScanner.app.loadOfflineEntitlement,
    consumeOfflineQuota: bdScanner.app.consumeOfflineQuota,
    clearOfflineEntitlement: bdScanner.app.clearOfflineEntitlement,
    onUpdateStart: bdScanner.app.onUpdateStart,
    onUpdateProgress: bdScanner.app.onUpdateProgress,
    onUpdateError: bdScanner.app.onUpdateError,
    autoPushReportToAndroid: bdScanner.android.autoPushReportToAndroid,
    startFullScan: bdScanner.android.startFullScan,
    getAndroidDashboardData: bdScanner.android.getDashboardData,
    getDeviceSecurityStatus: bdScanner.android.getDeviceSecurityStatus,
    performDeviceSecurityAction: bdScanner.android.performDeviceSecurityAction,
    readTextFile: bdScanner.app.readTextFile,
    firebaseAuthLogin: (email, password) => bdScanner.auth.login(email, password),
    firebaseAuthLogout: () => bdScanner.auth.logout(),
    firebaseAuthCreateUser: (email, password) => bdScanner.auth.createUser(email, password),
    firestoreCall: bdScanner.firestore.call
};

contextBridge.exposeInMainWorld('bdScanner', bdScanner);
contextBridge.exposeInMainWorld('electronAPI', electronAPI);

console.log('--- preload.js: bdScanner / electronAPI 브릿지 생성 완료 ---');
