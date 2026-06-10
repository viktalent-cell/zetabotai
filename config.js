/* ==========================================================================
   Nexuslogic.in Environment & Webhook Configuration
   ==========================================================================
   Toggle MODE between 'development' and 'production' to switch endpoints.
   ========================================================================== */

const APP_CONFIG = (function() {
    // ─── SWITCH THIS ───────────────────────────────────────────────
    const MODE = 'development';   // Change to 'production' when live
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

    const active = ENVIRONMENTS[MODE] || ENVIRONMENTS.development;

    return {
        /** Current mode label: 'development' or 'production' */
        mode: MODE,
        /** Human-readable label for the active environment */
        envLabel: active.label,
        /** Get a webhook URL by key name */
        getWebhook(key) {
            return active.webhooks[key] || null;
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
