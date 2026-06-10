/* ==========================================================================
   Nexuslogic.in Environment & Webhook Configuration
   ==========================================================================
   Toggle MODE between 'development' and 'production' to switch endpoints.
   ========================================================================== */

const APP_CONFIG = (function() {
    // ─── SWITCH THIS ───────────────────────────────────────────────
    const MODE = 'production';  // Use lowercase: 'development' or 'production'
    // ───────────────────────────────────────────────────────────────

    const ENVIRONMENTS = {
        development: {
            label: 'Development',
            webhooks: {
                // AI Call Booking Agent (new chat box inside merged form)
                aiCallBooking: 'https://api.nexuslogic.in/webhook-test/ai-call-booking-agent',
                // Nexus AI Assistant Chatbot (bottom-right floating widget)
                nexusAssistant: 'https://api.nexuslogic.in/webhook-test/nginx',
            }
        },
        production: {
            label: 'Production',
            webhooks: {
                aiCallBooking: 'https://api.nexuslogic.in/webhook/ai-call-booking-agent',
                nexusAssistant: 'https://api.nexuslogic.in/webhook/nginx',
            }
        }
    };

    // Normalize: ignore case so 'Production', 'PRODUCTION', 'production' all work
    const modeKey = MODE.toLowerCase();
    const active = ENVIRONMENTS[modeKey] || ENVIRONMENTS.development;

    // ─── Debug: log the active environment and all URLs ───────────
    console.log('[APP_CONFIG] Current MODE =', MODE);
    console.log('[APP_CONFIG] Active environment =', active.label);
    console.log('[APP_CONFIG] All URLs in active env:', JSON.stringify(active.webhooks, null, 2));
    console.log('[APP_CONFIG] aiCallBooking =', active.webhooks.aiCallBooking);
    console.log('[APP_CONFIG] nexusAssistant =', active.webhooks.nexusAssistant);
    // ───────────────────────────────────────────────────────────────

    return {
        /** Current mode label: 'development' or 'production' */
        mode: MODE,
        /** Human-readable label for the active environment */
        envLabel: active.label,
        /** Get a webhook URL by key name */
        getWebhook(key) {
            const url = active.webhooks[key] || null;
            console.log('[APP_CONFIG] getWebhook("' + key + '") =>', url);
            return url;
        },
        /** All webhook URLs for the active environment */
        webhooks: active.webhooks,
        /** List all available environment names */
        listEnvironments() {
            return Object.keys(ENVIRONMENTS);
        },
        /** Full environments object (for debugging) */
        _all: ENVIRONMENTS
    };
})();
