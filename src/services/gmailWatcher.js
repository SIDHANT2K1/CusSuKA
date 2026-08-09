/**
 * gmailWatcher.js
 * ─────────────────────────────────────────────────────────────────
 * Background Gmail inbox monitor for sidhantthakur2001@gmail.com
 *
 * Polls the Gmail integration (via Swytchcode runtime) every 30 seconds
 * and keeps an in-memory + JSON-file cache of the latest message headers.
 *
 * Consumers (e.g. the Express route /api/email-headers) call getHeaders()
 * for an instant response — no waiting for a live API call.
 * ─────────────────────────────────────────────────────────────────
 */

require('dotenv').config();
const fs   = require('fs');
const path = require('path');

// Swytchcode integration layer (handles live mode + sandbox fallback)
const gmailIntegration = require('../integrations/gmail');

// ─── Config ──────────────────────────────────────────────────────
const MONITORED_ACCOUNT  = process.env.MONITORED_GMAIL_ACCOUNT || 'sidhantthakur2001@gmail.com';
const POLL_INTERVAL_MS   = 30_000;   // 30 seconds
const HEADERS_CACHE_FILE = path.resolve(__dirname, '../data/email_headers.json');

// ─── In-memory state ──────────────────────────────────────────────
let cachedHeaders     = [];   // array of header objects
let lastRefreshedAt   = null; // ISO timestamp of last successful fetch
let isRefreshing      = false;

// ─── Helpers ─────────────────────────────────────────────────────

/**
 * Normalise a raw message from the Swytchcode Gmail layer into a
 * compact header record for the UI dropdown.
 */
function normaliseMessage(msg) {
  return {
    id            : msg.id           || `msg_${Date.now()}`,
    sender        : msg.sender       || msg.from || 'unknown@example.com',
    customer_name : msg.customer_name || msg.sender || 'Unknown Sender',
    subject       : msg.subject      || '(no subject)',
    date          : msg.date         || new Date().toLocaleString(),
    snippet       : msg.snippet      || (msg.body ? msg.body.slice(0, 120) + '…' : ''),
    body          : msg.body         || '',
    recipient     : msg.recipient    || MONITORED_ACCOUNT,
  };
}

/**
 * Persist the current cache to email_headers.json so the front-end
 * can also load it as a static asset if needed.
 */
function persistToFile(headers) {
  try {
    fs.mkdirSync(path.dirname(HEADERS_CACHE_FILE), { recursive: true });
    fs.writeFileSync(HEADERS_CACHE_FILE, JSON.stringify(headers, null, 2), 'utf8');
  } catch (err) {
    console.error('[GmailWatcher] Failed to write cache file:', err.message);
  }
}

// ─── Core refresh logic ──────────────────────────────────────────

async function refreshCache() {
  if (isRefreshing) return;          // prevent overlapping polls
  isRefreshing = true;

  try {
    console.log(`[GmailWatcher] Polling inbox for ${MONITORED_ACCOUNT}…`);

    const inboxData = await gmailIntegration.listMessages();
    const rawMessages = inboxData?.messages || inboxData || [];

    if (!Array.isArray(rawMessages)) {
      console.warn('[GmailWatcher] Unexpected inbox format — skipping refresh');
      return;
    }

    const fresh = rawMessages.map(normaliseMessage);

    cachedHeaders   = fresh;
    lastRefreshedAt = new Date().toISOString();

    console.log(`[GmailWatcher] Cache refreshed — ${fresh.length} message(s) for ${MONITORED_ACCOUNT}`);

    // Persist to JSON file (optional static-asset access)
    persistToFile(fresh);

  } catch (err) {
    console.error('[GmailWatcher] Error fetching inbox:', err.message);
  } finally {
    isRefreshing = false;
  }
}

// ─── Startup ─────────────────────────────────────────────────────

// Initial load immediately on startup
refreshCache();

// Recurring poll every 30 seconds
const pollingInterval = setInterval(refreshCache, POLL_INTERVAL_MS);

// Allow Node to exit cleanly if needed
pollingInterval.unref();

// ─── Public API ──────────────────────────────────────────────────

module.exports = {
  /** Returns the current cached headers array (instant, no I/O). */
  getHeaders() {
    return cachedHeaders;
  },

  /** Returns metadata about the watcher's current state. */
  getStatus() {
    return {
      monitored_account : MONITORED_ACCOUNT,
      total_messages    : cachedHeaders.length,
      last_refreshed_at : lastRefreshedAt,
      poll_interval_ms  : POLL_INTERVAL_MS,
      is_refreshing     : isRefreshing,
    };
  },

  /** Force an immediate refresh (callable from API route if needed). */
  async forceRefresh() {
    await refreshCache();
    return module.exports.getStatus();
  },
};
