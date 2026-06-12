// src/shared/ipcChannels.js
// IPC channel names are centralized here so main/preload stay in sync.

/**
 * IMPORTANT:
 * - Keep this file CommonJS only.
 * - Both main (require) and preload (require) depend on it.
 */
module.exports = {
  AUTH: {
    LOGIN: 'firebase-auth-login',
    LOGOUT: 'firebase-auth-logout',
    CREATE_USER: 'firebase-auth-create-user'
  },

  ANDROID: {
    CHECK_DEVICE_CONNECTION: 'check-device-connection',
    RUN_SCAN: 'run-scan',
    OPEN_SCAN_FILE: 'open-scan-file',
    GET_APP_DATA: 'get-app-data',
    UNINSTALL_APP: 'uninstall-app',
    NEUTRALIZE_APP: 'neutralize-app',
    DELETE_APK_FILE: 'delete-apk-file',
    AUTO_PUSH_REPORT: 'auto-push-report-to-android',
    START_FULL_SCAN: 'start-full-scan',
    GET_DASHBOARD_DATA: 'get-android-dashboard-data',
    GET_DEVICE_SECURITY_STATUS: 'get-device-security-status',
    // Device security action router (open settings / best-effort toggles)
    PERFORM_DEVICE_SECURITY_ACTION: 'perform-device-security-action',
    SET_DEVICE_SECURITY_SETTING: 'set-device-security-setting',
    OPEN_ANDROID_SETTINGS: 'open-android-settings'
  },

  IOS: {
    CHECK_CONNECTION: 'check-ios-connection',
    RUN_SCAN: 'run-ios-scan',
    CHECK_BACKUP_STATUS: 'check-ios-backup-status',
    DELETE_BACKUP: 'delete-ios-backup',
    FINALIZE_BACKUP_SESSION: 'finalize-ios-backup-session',
    EXPORT_REPORT_PDF: 'export-ios-report-pdf',
    PROGRESS: 'ios-scan-progress'
  },

  APP: {
    FORCE_WINDOW_RESET: 'force-window-reset',
    SAVE_SCAN_RESULT: 'saveScanResult',
    CHECK_FOR_UPDATE: 'checkForUpdate',
    SAVE_LOGIN_INFO: 'saveLoginInfo',
    GET_LOGIN_INFO: 'getLogininfo',
    READ_TEXT_FILE: 'read-text-file',
    APPEND_AUDIT_LOG: 'append-audit-log',
    GET_OFFLINE_PC_ID: 'get-offline-pc-id',
    SAVE_OFFLINE_ENTITLEMENT: 'save-offline-entitlement',
    LOAD_OFFLINE_ENTITLEMENT: 'load-offline-entitlement',
    CONSUME_OFFLINE_QUOTA: 'consume-offline-quota',
    CLEAR_OFFLINE_ENTITLEMENT: 'clear-offline-entitlement'
  },

  FIRESTORE: {
    CALL: 'firestore-call'
  },

  EVENTS: {
    UPDATE_START: 'update-start',
    UPDATE_PROGRESS: 'update-progress',
    UPDATE_ERROR: 'update-error'
  }
};
