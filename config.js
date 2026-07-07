/* ==========================================================================
   Zetabot AI Environment & Webhook Configuration
   ==========================================================================
   
   HOW TO SWITCH:
   
   1. SERVER  — choose which n8n proxy/server to point to:
        'api'   → https://api.zetabotai.com    (primary proxy)
        'ai'    → https://ai.zetabotai.com     (backup proxy)
        'local' → http://localhost:5678        (local n8n on your laptop)
   
      2. MODE  — choose the webhook stage:
        'development' → uses /webhook-test/ endpoints (safe testing)
        'production'  → uses /webhook/ endpoints (live)
   
   ⚠️  CORS NOTE for local production:
      n8n's production webhooks (/webhook/) do NOT send CORS headers
      by default. To use 'local' + 'production', configure CORS in
      your local n8n via:
        - n8n Webhook node → 'Response Headers' → add:
            Access-Control-Allow-Origin: *
        - Or set env var: N8N_CORS_ENABLE=true (requires restart)
   
   Changing either switch automatically updates ALL webhook URLs.
   ========================================================================== */

const APP_CONFIG = (function() {
    // ═══════════ TWEAK THESE ═══════════════
    const SERVER = 'local';      // 'api' | 'ai' | 'local'
    const MODE   = 'production'; // 'development' | 'production'
    // ═══════════════════════════════════════

    // ── Mobile / LAN testing ────────────────────────────────────
    // When SERVER='local' and testing from a phone/tablet on the
    // same Wi-Fi, set LOCAL_IP to your computer's LAN address
    // (e.g. '192.168.1.100').  Leave null to use localhost
    // (works with ADB reverse or desktop browser).
    const LOCAL_IP = null;       // e.g. '192.168.1.100' | null
    // ─────────────────────────────────────────────────────────────

    // ── Server base URLs ────────────────────────────────────────
    const localBase = LOCAL_IP
        ? 'http://' + LOCAL_IP + ':5678'
        : 'http://localhost:5678';

    const SERVERS = {
        api:   { label: 'api.zetabotai.com',    base: 'https://api.zetabotai.com' },
        ai:    { label: 'ai.zetabotai.com',     base: 'https://ai.zetabotai.com' },
        local: { label: LOCAL_IP ? LOCAL_IP + ':5678' : 'localhost:5678',  base: localBase }
    };

    // ── Webhook path prefix per mode ────────────────────────────
    const WEBHOOK_PATHS = {
        development: '/webhook-test',
        production:  '/webhook'
    };

    // ── Route suffixes (same regardless of server or mode) ──────
    const WEBHOOK_ROUTES = {
        aiCallBooking: '/ai-call-booking-agent',
        zetabotAssistant: '/nginx'
    };

    // ── Resolve ─────────────────────────────────────────────────
    const serverKey = SERVER.toLowerCase();
    const modeKey   = MODE.toLowerCase();

    const activeServer = SERVERS[serverKey] || SERVERS.api;
    const activePath   = WEBHOOK_PATHS[modeKey] || WEBHOOK_PATHS.development;

    // Build all webhook URLs
    const webhooks = {};
    for (const [name, route] of Object.entries(WEBHOOK_ROUTES)) {
        webhooks[name] = activeServer.base + activePath + route;
    }

    // ─── Debug output ───────────────────────────────────────────
    console.log('══════════════ APP_CONFIG ══════════════');
    console.log('  SERVER :', SERVER, '→', activeServer.label);
    console.log('  MODE   :', MODE);
    console.log('  Base   :', activeServer.base);
    console.log('  Path   :', activePath);
    console.log('  ── Webhook URLs ──');
    for (const [name, url] of Object.entries(webhooks)) {
        console.log('    ' + name + ':', url);
    }
    console.log('═══════════════════════════════════════');
    // ─────────────────────────────────────────────────────────────

    return {
        /** Current server key: 'api', 'ai', or 'local' */
        server: SERVER,
        /** Current mode: 'development' or 'production' */
        mode: MODE,
        /** Human-readable server label */
        serverLabel: activeServer.label,
        /** Get a webhook URL by key name */
        getWebhook(key) {
            const url = webhooks[key] || null;
            console.log('[APP_CONFIG] getWebhook("' + key + '") =>', url);
            return url;
        },
        /** All resolved webhook URLs for the active combination */
        webhooks: webhooks,
        /** List all available server names */
        listServers() {
            return Object.keys(SERVERS);
        },
        /** List all available mode names */
        listModes() {
            return Object.keys(WEBHOOK_PATHS);
        },
        /** Full objects (for debugging) */
        _servers: SERVERS,
        _routes: WEBHOOK_ROUTES
        };
})();

