/* ==========================================================================
   Zetabot AI Interaction Scripts
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // ================= AUDIO CONTEXT UNLOCK (prevents 2nd permission popup) =================
    // Browsers require a user gesture before allowing audio playback.
    // We create and resume an AudioContext on the first user interaction so that
    // when TTS audio arrives later, the browser already trusts this session.
    let audioUnlocked = false;
    function unlockAudio() {
        if (audioUnlocked) return;
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) {
                const ctx = new AudioCtx();
                if (ctx.state === 'suspended') {
                    ctx.resume().then(() => {
                        console.log('[Audio] 🔓 AudioContext unlocked for this session.');
                    });
                }
                // Keep a reference to prevent garbage collection
                window.__audioCtx = ctx;
                audioUnlocked = true;
            }
        } catch (e) {
            console.warn('[Audio] Could not unlock AudioContext:', e.message);
        }
    }
    // Unlock on ANY user click — mic, send button, chatbot bubble, anywhere on page
    document.addEventListener('click', unlockAudio, { once: true });

    // ================= DYNAMIC SPA ROUTING =================
    const navLinks = document.querySelectorAll('.nav-link, .foot-link');
    const sections = document.querySelectorAll('.page-section');
    const mobileNav = document.getElementById('main-nav');
    const mobileToggle = document.getElementById('mobile-toggle');

        function navigateToPage(pageId) {
        // Hide all sections with transition
        sections.forEach(sec => {
            sec.classList.remove('active-section');
        });

        // Show targets
        const targetSection = document.getElementById(`page-${pageId}`);
        if (targetSection) {
            targetSection.classList.add('active-section');
        }

                // Update active class on links
        navLinks.forEach(link => {
            if (link.getAttribute('data-page') === pageId) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        // Update URL hash (without triggering hashchange event)
        if (pageId && pageId !== 'home') {
            history.replaceState(null, '', '#' + pageId);
        } else {
            history.replaceState(null, '', window.location.pathname);
        }

        // Close mobile menu if active
        if (mobileNav.classList.contains('mobile-active')) {
            mobileNav.classList.remove('mobile-active');
            mobileToggle.classList.remove('active');
        }

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

        // Nav Link Click Event — only intercept SPA links that have data-page
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                const targetPage = link.getAttribute('data-page');
                if (!targetPage) return; // No data-page → allow normal browser navigation
                e.preventDefault();
                navigateToPage(targetPage);
            });
        });

        // On page load, check URL hash and activate the corresponding section
        function initializeFromHash() {
            const hash = window.location.hash.substring(1); // Remove '#'
            if (hash) {
                const targetSection = document.getElementById('page-' + hash);
                if (targetSection) {
                    navigateToPage(hash);
                }
            }
        }
        initializeFromHash();

        // Listen for hash changes (e.g., browser back/forward)
        window.addEventListener('hashchange', function() {
            const hash = window.location.hash.substring(1);
            if (hash) {
                const targetSection = document.getElementById('page-' + hash);
                if (targetSection) {
                    navigateToPage(hash);
                }
            }
        });

        // Mobile Navigation Toggle
    if (mobileToggle) {
        mobileToggle.addEventListener('click', () => {
            mobileNav.classList.toggle('mobile-active');
            mobileToggle.classList.toggle('active');
        });
    }

                // Logo Click triggers Home Page (only for SPA pages where href is '#')
    const logoNav = document.getElementById('nav-logo');
    if (logoNav) {
        logoNav.addEventListener('click', (e) => {
            const href = logoNav.getAttribute('href');
            if (href && href !== '#') return; // Has real href → allow normal navigation
            e.preventDefault();
            navigateToPage('home');
        });
    }

        // On page load, check URL hash and activate the corresponding section
        function initializeFromHash() {
            const hash = window.location.hash.substring(1);
            if (hash) {
                const targetSection = document.getElementById('page-' + hash);
                if (targetSection) {
                    navigateToPage(hash);
                }
            }
        }
        initializeFromHash();

        // Listen for hash changes (e.g., browser back/forward)
        window.addEventListener('hashchange', function() {
            const hash = window.location.hash.substring(1);
            if (hash) {
                const targetSection = document.getElementById('page-' + hash);
                if (targetSection) {
                    navigateToPage(hash);
                }
            }
        });

    // Navigation redirects for CTA buttons
    const btnAboutRedirect = document.querySelector('.btn-about-redirect');
    if (btnAboutRedirect) {
        btnAboutRedirect.addEventListener('click', () => navigateToPage('about'));
    }

    const btnServicesRedirect = document.querySelector('.btn-services-redirect');
    if (btnServicesRedirect) {
        btnServicesRedirect.addEventListener('click', () => navigateToPage('services'));
    }


    // ================= ROI SAVINGS CALCULATOR =================
    const rateInput = document.getElementById('calc-rate');
    const hoursInput = document.getElementById('calc-hours');
    const leadsInput = document.getElementById('calc-leads');

    const rateDisplay = document.getElementById('rate-display');
    const hoursDisplay = document.getElementById('hours-display');
    const leadsDisplay = document.getElementById('leads-display');

    const outHours = document.getElementById('out-hours-saved');
    const outMoney = document.getElementById('out-money-saved');
    const recSetup = document.getElementById('rec-setup');

    // ================= SESSION ID GENERATOR =================
    /**
     * Generates a fresh unique session ID per page load using sessionStorage.
     * sessionStorage is automatically cleared when the tab is closed,
     * so each new visit gets a brand-new ID. This ensures the n8n AI Agent
     * does not carry over stale memory from previous chat sessions.
     */
    let chatSessionId = null;
    function getChatSessionId() {
        if (!chatSessionId) {
            // Remove any stale ID first, then create a fresh one
            sessionStorage.removeItem('chat_session_id');
            chatSessionId = 'chat_' + Date.now() + '_' + Math.random().toString(36).substring(2, 10);
            sessionStorage.setItem('chat_session_id', chatSessionId);
        }
        return chatSessionId;
    }
    // Initialize immediately so the ID is locked in on page load
    getChatSessionId();

        // ================= VISITOR IP FETCHER (cached) =================
        /**
         * Fetches the visitor's public IP address via ipify and caches it.
         * Only makes one HTTP request; subsequent calls return the cached value.
         */
        let cachedVisitorIp = null;
        async function getVisitorIP() {
            if (cachedVisitorIp) return cachedVisitorIp;
            try {
                const response = await fetch('https://api.ipify.org?format=json');
                const data = await response.json();
                cachedVisitorIp = data.ip;
                console.log('[getVisitorIP] Resolved IP:', cachedVisitorIp);
                return cachedVisitorIp;
            } catch (error) {
                console.warn('[getVisitorIP] Could not fetch IP:', error.message);
                return null;
            }
        }
        // Kick off the IP fetch immediately so it's ready when needed
        getVisitorIP();

        // ================= WEBHOOK HELPER =================
        // Uses APP_CONFIG so it respects the current environment (development / production)
        const WEBHOOK_URL = APP_CONFIG.getWebhook('zetabotAssistant');
        console.log('[WEBHOOK_HELPER] zetabotAssistant URL:', WEBHOOK_URL);

        /**
         * Sends a payload to the n8n webhook.
         * The webhook expects { "message": "..." } and returns { "reply": "..." }.
         * Automatically attaches the visitor's IP address to every outgoing payload.
         */
        async function submitToWebhook(payload) {
            // Attach visitor IP to the payload
            payload.visitor_ip = await getVisitorIP();
        try {
            console.log('Sending to webhook:', JSON.stringify(payload));
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 35000);

            const response = await fetch(WEBHOOK_URL, {
                method: 'POST',
                mode: 'cors',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
                signal: controller.signal
            });

            clearTimeout(timeoutId);
                console.log('Webhook HTTP status:', response.status);

                // Read raw text first to handle empty/invalid responses gracefully
                const responseText = await response.text();
                console.log('Webhook raw response text:', responseText);

                let data;
                if (responseText && responseText.trim()) {
                    try {
                        data = JSON.parse(responseText);
                    } catch (parseError) {
                        console.error('Webhook JSON parse error:', parseError.name, parseError.message);
                        data = { output: 'Sorry, I encountered a connection glitch. Please try again! 🙏' };
                    }
                } else {
                    console.warn('Webhook returned empty response body');
                    data = { output: 'Sorry, I encountered a connection glitch. Please try again! 🙏' };
                }

                console.log('Webhook response data:', data);
                return data;
        } catch (error) {
            console.error('Webhook error details:', error.name, error.message);
            return null;
        }
    }

    function calculateSavings() {
        const hourlyRate = parseInt(rateInput.value) || 100;
        const hoursPerWeek = parseInt(hoursInput.value) || 15;
        const monthlyLeads = parseInt(leadsInput.value) || 100;

        // Display current values
        rateDisplay.textContent = `$${hourlyRate}`;
        hoursDisplay.textContent = `${hoursPerWeek} hrs`;
        leadsDisplay.textContent = monthlyLeads;

        // Perform calculation: Estimate 80% automation efficiency
        // Average month is 4.33 weeks
        const monthlyHoursSaved = Math.round(hoursPerWeek * 4.33 * 0.8);
        const monthlyDollarsSaved = Math.round(monthlyHoursSaved * hourlyRate);

        outHours.textContent = `${monthlyHoursSaved} hrs`;
        outMoney.textContent = `$${monthlyDollarsSaved.toLocaleString()}`;

        // Recommended Tier
        if (monthlyHoursSaved >= 40) {
            recSetup.textContent = 'Operations Autopilot (Tier 2)';
            recSetup.className = 'text-cyan';
        } else {
            recSetup.textContent = 'Starter Setup (Tier 1)';
            recSetup.className = 'text-glow';
        }
    }

    if (rateInput && hoursInput && leadsInput) {
        [rateInput, hoursInput, leadsInput].forEach(slider => {
            slider.addEventListener('input', calculateSavings);
        });
        // Run initial calculation
        calculateSavings();
    }


                                // ================= BILLING PRICING TOGGLE with Multi-Tier Coupon Support =================
        const billingCheckbox = document.getElementById('billing-checkbox');
        const amtStarter = document.getElementById('amt-starter');
        const amtGrowth = document.getElementById('amt-growth');
        const amtPartner = document.getElementById('amt-partner');
        const perStarter = document.getElementById('per-starter');
        const perGrowth = document.getElementById('per-growth');
        const perPartner = document.getElementById('per-partner');
        const origStarter = document.getElementById('orig-starter');
        const origGrowth = document.getElementById('orig-growth');
        const origPartner = document.getElementById('orig-partner');

        // --- Base prices per tier (monthly) ---
        const BASE_MONTHLY = {
            starter: 249,
            growth: 499,
            partner: 1399
        };

        // --- Base prices per tier (annual) ---
        const BASE_ANNUAL = {
            starter: 199,
            growth: 399,
            partner: 1199
        };

        // --- Original (reference) prices for strikethrough ---
        const ORIG_REF = {
            starter: 498,
            growth: 998,
            partner: 2798
        };

        // --- Website build reference prices ---
        const WS_BASIC = 499;
        const WS_PRO = 699;

                // --- Multi-tier coupon dictionary (obfuscated keys — no sequential guessing) ---
        const COUPON_DISCOUNTS = {
            'SAVE-X9F2': 15,
            'ZETA-FOUNDER-50': 50,
            'LAUNCH-B7K3': 20,
            'PARTNER-A8M1': 40,
            'ALPHA-R5N9': 35,
            'BETA-T4P7': 25,
            'EARLY-Q2W6': 30,
            'VIP-C3Z8': 45
        };

        // --- Coupon state ---
        let activeDiscountPercent = 0;

        /**
         * Format a number with commas for display.
         */
        function formatPrice(num) {
            return num.toLocaleString('en-US');
        }

        /**
         * Apply a percentage reduction to a value.
         */
        function applyDiscount(val, percent) {
            if (percent <= 0) return val;
            return Math.round(val * (1 - percent / 100));
        }

        /**
         * Update all discount badges across all price cards.
         */
        function updateBadges(percent) {
            var badges = document.querySelectorAll('.discount-badge-above');
            badges.forEach(function(badge) {
                if (percent > 0) {
                    badge.textContent = percent + '% Discount Applied!';
                } else {
                    badge.textContent = '🎁 Limited Time Offer';
                }
            });
        }

        /**
         * Recalculate all displayed prices based on:
         * - billing toggle (monthly vs annual)
         * - active coupon discount percentage
         */
        function updateAllPrices() {
            var isAnnual = billingCheckbox.checked;
            var basePrices = isAnnual ? BASE_ANNUAL : BASE_MONTHLY;
            var pct = activeDiscountPercent;

            // Calculate subscription prices
            var starterVal = applyDiscount(basePrices.starter, pct);
            var growthVal = applyDiscount(basePrices.growth, pct);
            var partnerVal = applyDiscount(basePrices.partner, pct);

            // Calculate original (strikethrough) prices
            var origStarterVal = applyDiscount(ORIG_REF.starter, pct);
            var origGrowthVal = applyDiscount(ORIG_REF.growth, pct);
            var origPartnerVal = applyDiscount(ORIG_REF.partner, pct);

            // Update DOM
            amtStarter.textContent = formatPrice(starterVal);
            amtGrowth.textContent = formatPrice(growthVal);
            amtPartner.textContent = formatPrice(partnerVal);

            perStarter.textContent = '/month';
            perGrowth.textContent = '/month';
            perPartner.textContent = '/month';

            origStarter.textContent = '$' + formatPrice(origStarterVal);
            origGrowth.textContent = '$' + formatPrice(origGrowthVal);
            origPartner.textContent = '$' + formatPrice(origPartnerVal);

            // Update website build one-time prices
            updateWebsiteBuildPrices();

            // Update dynamic badges
            updateBadges(pct);
        }

        /**
         * Update the one-time website build prices.
         */
        function updateWebsiteBuildPrices() {
            var wsBasic = document.getElementById('ws-price-basic');
            var wsPro = document.getElementById('ws-price-pro');
            if (!wsBasic || !wsPro) return;

            var pct = activeDiscountPercent;
            var basicPrice = applyDiscount(WS_BASIC, pct);
            var proPrice = applyDiscount(WS_PRO, pct);

            wsBasic.textContent = '$' + formatPrice(basicPrice);
            wsPro.textContent = '$' + formatPrice(proPrice);
        }

        // --- Billing toggle event (does NOT reset coupon) ---
        if (billingCheckbox) {
            billingCheckbox.addEventListener('change', function () {
                updateAllPrices();
            });
        }

                // ================= MULTI-PERCENTAGE COUPON CODE SYSTEM (obfuscated + rate-limited) =================
        var couponInput = document.getElementById('coupon-input');
        var couponApplyBtn = document.getElementById('coupon-apply-btn');
        var couponSuccessMsg = document.getElementById('coupon-success-msg');
        var couponErrorMsg = document.getElementById('coupon-error-msg');

        // --- Anti-brute-force state ---
        var invalidAttempts = 0;
        var MAX_INVALID_ATTEMPTS = 3;
        var isCouponLocked = false;

        /**
         * Apply a coupon discount percentage, or handle invalid / locked states.
         * @param {number} percent  - Discount percent (> 0 = valid, 0 = invalid).
         * @param {boolean} isLocked - Whether input should be locked due to rate limit.
         */
        function applyCoupon(percent, isLocked) {
            activeDiscountPercent = percent;

            if (isLocked) {
                couponSuccessMsg.classList.add('hidden');
                couponErrorMsg.textContent = 'Too many invalid attempts. Please try again later.';
                couponErrorMsg.classList.remove('hidden');
                // Disable the input and button
                couponInput.disabled = true;
                couponApplyBtn.disabled = true;
                return;
            }

            if (percent > 0) {
                couponSuccessMsg.textContent = 'Success! Your ' + percent + '% client discount has been applied to all options.';
                couponSuccessMsg.classList.remove('hidden');
                couponErrorMsg.classList.add('hidden');
            } else {
                couponSuccessMsg.classList.add('hidden');
                couponErrorMsg.textContent = 'Invalid coupon code. Please try again.';
                couponErrorMsg.classList.remove('hidden');
            }

            updateAllPrices();
        }

        if (couponApplyBtn && couponInput) {
            couponApplyBtn.addEventListener('click', function () {
                // If already locked, do nothing
                if (isCouponLocked) return;

                var enteredCode = couponInput.value.trim().toUpperCase();

                if (COUPON_DISCOUNTS.hasOwnProperty(enteredCode)) {
                    // Valid code — reset attempts and apply
                    invalidAttempts = 0;
                    var discount = COUPON_DISCOUNTS[enteredCode];
                    couponInput.value = ''; // Clear input after success
                    applyCoupon(discount, false);
                } else {
                    // Invalid code — increment attempts
                    invalidAttempts++;

                    if (invalidAttempts >= MAX_INVALID_ATTEMPTS) {
                        isCouponLocked = true;
                        applyCoupon(0, true); // Locked state
                    } else {
                        applyCoupon(0, false); // Normal invalid message
                    }
                }
            });

            // Allow pressing Enter to submit coupon
            couponInput.addEventListener('keypress', function (e) {
                if (e.key === 'Enter') {
                    couponApplyBtn.click();
                }
            });
        }

        // Initialize prices on page load (only if pricing elements exist)
        if (billingCheckbox) {
            updateAllPrices();
        }


    // ================= LEAD MAGNETS & MODALS TRIGGER SYSTEM =================
    const modalChecksheet = document.getElementById('modal-checksheet');
    const checksheetClose = document.getElementById('checksheet-modal-close');
    const checksheetForm = document.getElementById('checksheet-download-form');
    const checksheetSuccess = document.getElementById('checksheet-success');

    // Trigger Download Modals
    document.querySelectorAll('.btn-checksheet-trigger').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            modalChecksheet.classList.remove('hidden');
            checksheetForm.classList.remove('hidden');
            checksheetSuccess.classList.add('hidden');
        });
    });

    if (checksheetClose) {
        checksheetClose.addEventListener('click', () => {
            modalChecksheet.classList.add('hidden');
        });
    }

    if (checksheetForm) {
        checksheetForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('check-email').value;
            if (email) {
                // Send to webhook (fire-and-forget)
                submitToWebhook({
                    message: `New checksheet download request. Email: ${email}`,
                    source: 'checksheet-modal',
                    email: email
                });

                checksheetForm.classList.add('hidden');
                checksheetSuccess.classList.remove('hidden');
            }
        });
    }

        // Get Free Sample Triggers (Redirects to Contact page)
    document.querySelectorAll('.btn-sample-trigger').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            navigateToPage('contact');

            const bookingWidget = document.querySelector('.booking-widget-single');
            if (bookingWidget) {
                bookingWidget.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        });
    });

        // ================= AI BOOKING CHAT (no form — AI collects all details) =================
    const aiChatBox = document.getElementById('ai-chat-box');
    const aiChatMessages = document.getElementById('ai-chat-messages');
    const aiChatInput = document.getElementById('ai-chat-input');
    const aiChatSend = document.getElementById('ai-chat-send');
    const aiChatLoading = document.getElementById('ai-chat-loading');
    const bookingSuccessBox = document.getElementById('booking-success-box');
    const successMsgText = document.getElementById('success-message-text');
    const btnResetBooking = document.getElementById('btn-reset-booking');

    // Session ID for the AI booking agent
    let bookingSessionId = 'booking_' + Date.now() + '_' + Math.random().toString(36).substring(2, 10);

        function appendAiMessage(text, sender) {
        const msgNode = document.createElement('div');
        msgNode.className = 'ai-msg ai-' + sender;
        msgNode.innerHTML = linkifyAndSanitize(text);
        aiChatMessages.appendChild(msgNode);
        aiChatMessages.scrollTop = aiChatMessages.scrollHeight;
    }

    function showAiLoading(show) {
        if (show) {
            aiChatLoading.classList.remove('hidden');
            aiChatInput.disabled = true;
            aiChatSend.disabled = true;
        } else {
            aiChatLoading.classList.add('hidden');
            aiChatInput.disabled = false;
            aiChatSend.disabled = false;
            aiChatInput.focus();
        }
    }

    async function sendToAiBookingAgent(userMessage) {
        const webhookUrl = APP_CONFIG.getWebhook('aiCallBooking');
        console.log('[sendToAiBookingAgent] Using webhook URL:', webhookUrl);
        console.log('[sendToAiBookingAgent] Current MODE:', APP_CONFIG.mode);

        showAiLoading(true);

        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 60000);

                        const payload = {
                message: userMessage,
                source: 'ai-booking-chat',
                sessionId: bookingSessionId,
                visitor_ip: await getVisitorIP()
            };
            console.log('[sendToAiBookingAgent] Sending payload:', JSON.stringify(payload, null, 2));

            const response = await fetch(webhookUrl, {
                method: 'POST',
                mode: 'cors',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            console.log('[sendToAiBookingAgent] HTTP response status:', response.status);
                        console.log('[sendToAiBookingAgent] HTTP response headers:', [...response.headers.entries()]);

            // Read raw text first to handle empty/invalid responses gracefully
            const bookingResponseText = await response.text();
            console.log('[sendToAiBookingAgent] Raw response text:', bookingResponseText);

            let data;
            if (bookingResponseText && bookingResponseText.trim()) {
                try {
                    data = JSON.parse(bookingResponseText);
                } catch (parseError) {
                    console.error('[sendToAiBookingAgent] JSON parse error:', parseError.name, parseError.message);
                    data = { output: 'Sorry, I encountered a connection glitch. Please try again! 🙏' };
                }
            } else {
                console.warn('[sendToAiBookingAgent] Empty response body');
                data = { output: 'Sorry, I encountered a connection glitch. Please try again! 🙏' };
            }

            console.log('[sendToAiBookingAgent] Parsed response:', JSON.stringify(data, null, 2));

            let reply = null;
            if (data) {
                if (data.reply) reply = data.reply;
                else if (data.output) reply = data.output;
                else if (data.response) reply = data.response;
                else if (data.text) reply = data.text;
                else if (data.message) reply = data.message;
                else if (typeof data === 'string') reply = data;
            }

            if (reply) {
                appendAiMessage(reply, 'bot');
                // If the reply contains booking confirmation keywords, show success
                if (reply.toLowerCase().includes('confirmed') || reply.toLowerCase().includes('scheduled')) {
                    // Optional: show success state after AI confirms
                }
            } else {
                appendAiMessage('Sorry, I encountered an error. Please try again or email us directly.', 'bot');
            }
                } catch (error) {
            console.error('[sendToAiBookingAgent] Error name:', error.name);
            console.error('[sendToAiBookingAgent] Error message:', error.message);
            console.error('[sendToAiBookingAgent] Full URL attempted:', webhookUrl);
            
            let userMsg = '';
            if (error.name === 'AbortError') {
                userMsg = 'The request timed out after 20 seconds. The n8n workflow may not be running or is unreachable.';
            } else if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
                // CORS error or network failure — browser can't reach the endpoint
                userMsg = 'Browser blocked the request (CORS / network). Check the n8n production webhook:\n' +
                          '1. Is the workflow Active? (toggle ON)\n' +
                          '2. Does the webhook response include header: Access-Control-Allow-Origin: *\n' +
                          '3. Is n8n running and listening on port 5678?';
            } else if (error.message && (error.message.includes('ERR_CONNECTION_REFUSED') || error.message.includes('ECONNREFUSED'))) {
                userMsg = 'Connection refused — n8n may not be running on port 5678. Start n8n and try again.';
            } else {
                userMsg = 'Error: ' + error.name + ' — ' + (error.message || '(no details)') + '. Check browser console (F12 > Console) for full log.';
            }
            
            appendAiMessage(userMsg, 'bot');
        } finally {
            showAiLoading(false);
        }
    }

    // On contact page load, show the AI chat box immediately and start the conversation
    function initAiBookingChat() {
        if (!aiChatBox) return;
        
        // Make sure chat is visible (not hidden)
        aiChatBox.classList.remove('hidden');
        bookingSuccessBox.classList.add('hidden');
        
        // Only send initial greeting if there are no messages yet
        if (aiChatMessages.children.length === 0) {
            const greeting = 'Hello! I can help you schedule a 10-minute strategy call with Vik. Please tell me your name, email, and any preferred date or time, and I will check availability.';
            appendAiMessage(greeting, 'bot');
        }
    }

        // Hook into navigateToPage to init AI chat when contact page is shown
    const originalNavigate = window.navigateToPage || navigateToPage;
    window.navigateToPage = function(pageId) {
        originalNavigate(pageId);
        if (pageId === 'contact') {
            setTimeout(initAiBookingChat, 100);
        }
    };
    // Also call on initial page load if contact is active (edge case)
    const contactSection = document.getElementById('page-contact');
    if (contactSection && contactSection.classList.contains('active-section')) {
        setTimeout(initAiBookingChat, 200);
    }

        // Handle AI chat send
    async function handleAiChatSend() {
        const text = aiChatInput.value.trim();
        if (!text) return;

        appendAiMessage(text, 'user');
        aiChatInput.value = '';
        await sendToAiBookingAgent(text);
    }

    if (aiChatSend && aiChatInput) {
        aiChatSend.addEventListener('click', handleAiChatSend);
        aiChatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleAiChatSend();
        });
    }

    // Reset booking
    if (btnResetBooking) {
        btnResetBooking.addEventListener('click', () => {
            aiChatMessages.innerHTML = '';
            aiChatBox.classList.remove('hidden');
            bookingSuccessBox.classList.add('hidden');
            bookingSessionId = 'booking_' + Date.now() + '_' + Math.random().toString(36).substring(2, 10);
            // Send fresh greeting
            const greeting = 'Hello! I can help you schedule a 10-minute strategy call with Vik. Please tell me your name, email, and any preferred date or time, and I will check availability.';
            appendAiMessage(greeting, 'bot');
        });
    }

        // Sample triggers — navigate to contact page and scroll to booking widget
    document.querySelectorAll('.btn-sample-trigger').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            navigateToPage('contact');

            const bookingWidget = document.querySelector('.booking-widget-single');
            if (bookingWidget) bookingWidget.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
    });

    // Book triggers — navigate to contact page and scroll to booking widget
    document.querySelectorAll('.btn-book-trigger').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            navigateToPage('contact');
            const bookingWidget = document.querySelector('.booking-widget-single');
            if (bookingWidget) bookingWidget.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
    });

        // ================= CALENDAR (simplified - date picker only) =================
    const calDaysContainer = document.getElementById('cal-days-container');
    const calMonthYear = document.getElementById('cal-month-year');
    const calPrev = document.getElementById('cal-prev');
    const calNext = document.getElementById('cal-next');

    let currentYear = 2026;
    let currentMonth = 5; // June

    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    
    function renderCalendar() {
        if (!calDaysContainer) return;
        calDaysContainer.innerHTML = '';
        calMonthYear.textContent = monthNames[currentMonth] + ' ' + currentYear;

        const firstDay = new Date(currentYear, currentMonth, 1).getDay();
        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

        // Calculate padding for Mon-Fri grid
        let paddingDays = 0;
        if (firstDay >= 1 && firstDay <= 5) {
            paddingDays = firstDay - 1;
        }

        for (let i = 0; i < paddingDays; i++) {
            const emptyNode = document.createElement('div');
            emptyNode.className = 'cal-day empty';
            calDaysContainer.appendChild(emptyNode);
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const checkDate = new Date(currentYear, currentMonth, day);
            const dayOfWeek = checkDate.getDay();

            if (dayOfWeek >= 1 && dayOfWeek <= 5) {
                const dayNode = document.createElement('div');
                dayNode.className = 'cal-day active-day';
                dayNode.textContent = day;
                dayNode.setAttribute('data-day', day);

                // Disable past days
                if (currentYear === 2026 && currentMonth === 5 && day < 5) {
                    dayNode.classList.add('disabled');
                    dayNode.classList.remove('active-day');
                }

                calDaysContainer.appendChild(dayNode);
            }
        }
    }

    if (calPrev) {
        calPrev.addEventListener('click', () => {
            currentMonth--;
            if (currentMonth < 0) { currentMonth = 11; currentYear--; }
            renderCalendar();
        });
    }

    if (calNext) {
        calNext.addEventListener('click', () => {
            currentMonth++;
            if (currentMonth > 11) { currentMonth = 0; currentYear++; }
            renderCalendar();
        });
    }

    renderCalendar();

        // ── Event delegation: clicking a calendar day selects it and sends date to booking agent ──
    if (calDaysContainer) {
        calDaysContainer.addEventListener('click', function(e) {
            var dayEl = e.target.closest('.cal-day.active-day');
            if (!dayEl) return;

            // Remove selected-day from all days, then mark this one
            calDaysContainer.querySelectorAll('.cal-day').forEach(function(d) {
                d.classList.remove('selected-day');
            });
            dayEl.classList.add('selected-day');

            // Get the selected date
            var selectedDay = dayEl.getAttribute('data-day') || dayEl.textContent;
            var selectedDate = monthNames[currentMonth] + ' ' + selectedDay + ', ' + currentYear;

            // Focus the AI chat input
            var chatInput = document.getElementById('ai-chat-input');
            if (chatInput) {
                chatInput.focus();
            }

            // Send the selected date to the AI booking agent
            var dateMessage = 'I would like to book a call on ' + selectedDate + '.';
            
            // Only send if the AI booking chat container exists and is visible
            var aiChatBox = document.getElementById('ai-chat-box');
            if (aiChatBox && !aiChatBox.classList.contains('hidden')) {
                // Check if the sendToAiBookingAgent function is available and not currently loading
                var loadingEl = document.getElementById('ai-chat-loading');
                var isNotLoading = !loadingEl || loadingEl.classList.contains('hidden');
                
                if (typeof sendToAiBookingAgent === 'function' && isNotLoading) {
                    appendAiMessage(dateMessage, 'user');
                    sendToAiBookingAgent(dateMessage);
                } else if (chatInput) {
                    // Fallback: pre-fill the input if the agent isn't ready
                    chatInput.value = dateMessage;
                }
            }
        });
    }

    // ================= WHATSAPP POPUP TOGGLE =================
    const waBubble = document.getElementById('wa-bubble');
    const waPopup = document.getElementById('wa-popup');
    const waPopupClose = document.getElementById('wa-popup-close');

    if (waBubble && waPopup) {
        waBubble.addEventListener('click', () => {
            waPopup.classList.toggle('hidden');
            // Hide notification badge once clicked
            const badge = waBubble.querySelector('.wa-notification-badge');
            if (badge) badge.classList.add('hidden');
        });
    }

    if (waPopupClose) {
        waPopupClose.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent bubble toggle triggers
            waPopup.classList.add('hidden');
        });
    }


    // ================= MOCK AI CHATBOT SYSTEM =================
    const botBubble = document.getElementById('bot-bubble');
    const botWindow = document.getElementById('bot-window');
    const botWinClose = document.getElementById('bot-win-close');
    
    const botMessagesBox = document.getElementById('bot-messages-box');
    const botInputField = document.getElementById('bot-input-field');
    const botSendBtn = document.getElementById('btn-bot-send');

        const botFloatBubble = document.getElementById('bot-float-bubble');

    if (botBubble && botWindow) {
        botBubble.addEventListener('click', () => {
            botWindow.classList.toggle('hidden');
            // Hide the floating speech bubble once the chatbot is opened
            if (botFloatBubble) {
                botFloatBubble.classList.add('hidden-bubble');
            }
        });
    }

    // Also hide the floating bubble if the user clicks it
    if (botFloatBubble) {
        botFloatBubble.addEventListener('click', () => {
            botFloatBubble.classList.add('hidden-bubble');
            // Open the chatbot window
            if (botWindow) botWindow.classList.remove('hidden');
        });
    }

    if (botWinClose) {
        botWinClose.addEventListener('click', () => {
            botWindow.classList.add('hidden');
        });
    }

        /**
     * Converts URLs in text into clickable anchor tags, safely escaped.
     */
    function linkifyAndSanitize(text) {
        // First escape HTML to prevent XSS
        const escaped = text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');

        // Then convert URLs to clickable links
        return escaped.replace(
            /(https?:\/\/[^\s<]+|www\.[^\s<]+)/gi,
            function(url) {
                let href = url;
                if (!href.startsWith('http')) {
                    href = 'https://' + href;
                }
                return '<a href="' + href + '" target="_blank" rel="noopener noreferrer" style="color: #00e5f5; text-decoration: underline;">' + url + '</a>';
            }
        );
    }

    /**
     * Converts a base64-encoded MP3 string into an HTML5 Audio object.
     * Returns the Audio element, or null on failure.
     */
    function createAudioFromBase64(base64String) {
        try {
            const binaryString = atob(base64String);
            const bytes = new Uint8Array(binaryString.length);
            for (let i = 0; i < binaryString.length; i++) {
                bytes[i] = binaryString.charCodeAt(i);
            }
            const blob = new Blob([bytes], { type: 'audio/mpeg' });
            const audioUrl = URL.createObjectURL(blob);
            const audio = new Audio(audioUrl);
            console.log('[Audio] ✅ Audio object created from base64, duration pending load...');
            return audio;
        } catch (error) {
            console.error('[Audio] ❌ Failed to create audio from base64:', error.message);
            return null;
        }
    }

    function appendMessage(text, sender) {
        const msgNode = document.createElement('div');
        msgNode.className = `bot-msg-line ${sender}`;
        msgNode.innerHTML = linkifyAndSanitize(text);
        botMessagesBox.appendChild(msgNode);
        
        // Auto Scroll
        botMessagesBox.scrollTop = botMessagesBox.scrollHeight;
    }

    async function generateBotReply(userQuery) {
        // Typing indicator
        const typingNode = document.createElement('div');
        typingNode.className = 'bot-msg-line bot';
        typingNode.textContent = 'Zetabot AI is thinking...';
        botMessagesBox.appendChild(typingNode);
        botMessagesBox.scrollTop = botMessagesBox.scrollHeight;

        // Send user message to n8n AI Agent via webhook
        const response = await submitToWebhook({
            message: userQuery,
            source: 'chatbot',
            sessionId: getChatSessionId()
        });

        // Remove typing indicator
        typingNode.remove();

        // Extract the AI reply from the webhook response
        // Try common response field names from n8n AI Agent
        let reply = null;

        if (response) {
            if (response.reply) {
                reply = response.reply;
            } else if (response.output) {
                reply = response.output;
            } else if (response.response) {
                reply = response.response;
            } else if (response.text) {
                reply = response.text;
            } else if (response.message) {
                reply = response.message;
            } else if (typeof response === 'string') {
                reply = response;
            }
        }

        if (reply) {
            appendMessage(reply, 'bot');
            // ── Handle TTS audio: parse, load, and auto-play ──
            if (response && response.audio) {
                console.log('[Audio] 📦 Audio data received, base64 length:', response.audio.length);
                window._lastAudioResponse = createAudioFromBase64(response.audio);
                if (window._lastAudioResponse) {
                    window._lastAudioResponse.addEventListener('canplaythrough', () => {
                        console.log('[Audio] ▶️ Audio loaded, attempting auto-play...');
                        window._lastAudioResponse.play().then(() => {
                            console.log('[Audio] 🔈 Playing audio response...');
                        }).catch(err => {
                            console.warn('[Audio] ⚠️ Autoplay blocked by browser:', err.message);
                            console.warn('[Audio] ℹ️  User must interact with the page first (click anywhere).');
                        });
                    }, { once: true });
                    // Fallback: if canplaythrough already fired before listener was attached
                    if (window._lastAudioResponse.readyState >= 3) {
                        console.log('[Audio] ▶️ Audio already loaded, playing immediately...');
                        window._lastAudioResponse.play().catch(err => {
                            console.warn('[Audio] ⚠️ Autoplay blocked:', err.message);
                        });
                    }
                }
            }
        } else {
            // Fallback: use mock data if webhook fails
            const query = userQuery.toLowerCase();
            let fallback = '';
            if (query.includes('intake') || query.includes('qualify') || query.includes('lead')) {
                fallback = 'Our AI agents capture and qualify leads 24/7, answer FAQs, and book consultations instantly across your website and WhatsApp. Would you like a Free Website or Automation Sample to see how it works?';
            } else if (query.includes('automation') || query.includes('workflow') || query.includes('ai') || query.includes('bot')) {
                fallback = 'Our workflow automation connects your CRM, generates documents, and eliminates repetitive admin tasks. Want us to send you a Custom Business Automation Audit?';
            } else if (query.includes('sample') || query.includes('free')) {
                fallback = 'To claim your Free Sample: Nav to our Contact page, select Free Website / Automation Sample in the checklist, and submit your details. Vik will follow up in 48 hours!';
                        } else if (query.includes('price') || query.includes('cost')) {
                        fallback = 'We offer a monthly Starter Setup at $249/mo, Operations Autopilot at $499/mo, and Fractional AI Partner at $1,399/mo with annual plans up to 20% off. Check our Pricing tab for full details!';
            } else {
                fallback = 'Thanks for checking in! Zetabot AI specializes in AI agents, business workflow automation, and web development for small businesses and licensed professionals. Would you like to schedule a 10-Minute Call or claim a Free Sample?';
            }
            appendMessage(fallback, 'bot');
        }
    }

    // ================= AUTO-EXPAND TEXTAREA HELPER =================
    function autoResizeInput() {
    // Reset height to auto so scrollHeight gives us the true content height
    botInputField.style.height = 'auto';
    // Set the height to the scrollHeight (capped by CSS max-height)
    botInputField.style.height = botInputField.scrollHeight + 'px';
    }

    // Attach input event listener to auto-resize when user types
    if (botInputField) {
    botInputField.addEventListener('input', autoResizeInput);
    }

    // ================= VOICE CHAT (Web Speech API) =================
    const btnVoiceChat = document.getElementById('btn-voice-chat');

    let isListening = false;
    let isProcessing = false;
    let recognition = null;
    let silenceTimer = null;

    function startVoiceChat() {
        // ── Audio-interruption guard: stop any actively-playing TTS audio ──
        if (window._lastAudioResponse && !window._lastAudioResponse.paused) {
            window._lastAudioResponse.pause();
            window._lastAudioResponse.currentTime = 0;
            console.log('[Audio] ⏹️ TTS audio interrupted by mic click.');
        }

        // Determine the correct SpeechRecognition constructor
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            console.warn('[VoiceChat] SpeechRecognition not supported in this browser.');
            return;
        }

        // Toggle off if already listening
        if (isListening) {
            if (recognition) {
                recognition.stop();
            }
            return;
        }

        // Create a new recognition instance
                recognition = new SpeechRecognition();
        recognition.interimResults = true;
        recognition.continuous = true;
        recognition.lang = 'en-US';

        isListening = true;
        btnVoiceChat.classList.add('is-listening');
        btnVoiceChat.classList.remove('is-processing');

                                                                // ── Handle real-time transcription with silence debounce ──
        recognition.onresult = function(event) {
            // Cancel the previous silence timer — user is still speaking
            clearTimeout(silenceTimer);

            // Compute incremental diffs between consecutive results.
            // Android Chrome can deliver cumulative transcripts per result
            // (e.g. result[0]="hey", result[1]="hey what's", result[2]="hey what's up")
            // as well as re-deliver ALL results on every onresult.
            // By extracting only the *new* text relative to the previous final
            // result, we avoid duplication in both scenarios.
            let transcript = '';
            let prevText = '';
            for (let i = 0; i < event.results.length; i++) {
                const result = event.results[i];
                const text = result[0].transcript.trim();
                if (result.isFinal) {
                    if (prevText && text.startsWith(prevText)) {
                        // Cumulative: extract only new portion
                        var addition = text.substring(prevText.length).trim();
                        if (addition) transcript += addition + ' ';
                    } else {
                        // Independent segment
                        transcript += text + ' ';
                    }
                    prevText = text;
                } else {
                    // Interim: show what's new since last final
                    if (prevText && text.startsWith(prevText)) {
                        transcript += text.substring(prevText.length).trim();
                    } else {
                        transcript += text;
                    }
                }
            }
            botInputField.value = transcript.trim();
            // Auto-expand the textarea to show the full transcription
            autoResizeInput();

            // Start a new 2-second silence timer
            // If no new speech comes in during this window, recognition will stop
            silenceTimer = setTimeout(function() {
                if (isListening) {
                    recognition.stop();
                }
            }, 1000);
        };

        // ── Handle microphone / permission errors ──
        recognition.onerror = function(event) {
            console.error('[VoiceChat] Error:', event.error, event.message || '');
            // Reset listening state
            isListening = false;
            btnVoiceChat.classList.remove('is-listening');
        };

                                // ── Handle speech end → auto-send to n8n ──
        recognition.onend = function() {
            // Clear any pending silence timer
            if (silenceTimer) {
                clearTimeout(silenceTimer);
                silenceTimer = null;
            }

                        isListening = false;
            isProcessing = true;
            btnVoiceChat.classList.remove('is-listening');
            btnVoiceChat.classList.add('is-processing');

            // Grab the final transcribed text
            const finalText = botInputField.value.trim();

            if (finalText) {
                // Using Promise.resolve to await handleChatSend completion,
                // then reset processing state
                Promise.resolve(handleChatSend()).finally(function() {
                    isProcessing = false;
                    btnVoiceChat.classList.remove('is-processing');
                    // Reset textarea height after sending
                    resetInputHeight();
                });
            } else {
                // No text transcribed — just reset
                isProcessing = false;
                btnVoiceChat.classList.remove('is-processing');
                resetInputHeight();
            }
        };

        // Start listening
        recognition.start();
    }

    if (btnVoiceChat) {
        btnVoiceChat.addEventListener('click', startVoiceChat);
    }

    // ================= VOICE CHAT FOR AI BOOKING ASSISTANT =================
    const btnVoiceBooking = document.getElementById('btn-voice-booking');

    let isBookingListening = false;
    let isBookingProcessing = false;
    let bookingRecognition = null;
    let bookingSilenceTimer = null;

    function startBookingVoiceChat() {
        // ── Audio-interruption guard ──
        if (window._lastAudioResponse && !window._lastAudioResponse.paused) {
            window._lastAudioResponse.pause();
            window._lastAudioResponse.currentTime = 0;
            console.log('[Audio] ⏹️ TTS audio interrupted by booking mic click.');
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            console.warn('[VoiceChat-Booking] SpeechRecognition not supported in this browser.');
            return;
        }

        // Toggle off if already listening
        if (isBookingListening) {
            if (bookingRecognition) {
                bookingRecognition.stop();
            }
            return;
        }

        // Create a new recognition instance
        bookingRecognition = new SpeechRecognition();
        bookingRecognition.interimResults = true;
        bookingRecognition.continuous = true;
        bookingRecognition.lang = 'en-US';

        isBookingListening = true;
        btnVoiceBooking.classList.add('is-listening');
        btnVoiceBooking.classList.remove('is-processing');

        // ── Handle real-time transcription with silence debounce ──
        bookingRecognition.onresult = function(event) {
            clearTimeout(bookingSilenceTimer);

            let transcript = '';
            let prevText = '';
            for (let i = 0; i < event.results.length; i++) {
                const result = event.results[i];
                const text = result[0].transcript.trim();
                if (result.isFinal) {
                    if (prevText && text.startsWith(prevText)) {
                        var addition = text.substring(prevText.length).trim();
                        if (addition) transcript += addition + ' ';
                    } else {
                        transcript += text + ' ';
                    }
                    prevText = text;
                } else {
                    if (prevText && text.startsWith(prevText)) {
                        transcript += text.substring(prevText.length).trim();
                    } else {
                        transcript += text;
                    }
                }
            }
            if (aiChatInput) {
                aiChatInput.value = transcript.trim();
            }

            bookingSilenceTimer = setTimeout(function() {
                if (isBookingListening) {
                    bookingRecognition.stop();
                }
            }, 1000);
        };

        // ── Handle microphone / permission errors ──
        bookingRecognition.onerror = function(event) {
            console.error('[VoiceChat-Booking] Error:', event.error, event.message || '');
            isBookingListening = false;
            btnVoiceBooking.classList.remove('is-listening');
        };

        // ── Handle speech end → auto-send to booking agent ──
        bookingRecognition.onend = function() {
            if (bookingSilenceTimer) {
                clearTimeout(bookingSilenceTimer);
                bookingSilenceTimer = null;
            }

            isBookingListening = false;
            isBookingProcessing = true;
            btnVoiceBooking.classList.remove('is-listening');
            btnVoiceBooking.classList.add('is-processing');

            const finalText = aiChatInput ? aiChatInput.value.trim() : '';

            if (finalText) {
                Promise.resolve(handleAiChatSend()).finally(function() {
                    isBookingProcessing = false;
                    btnVoiceBooking.classList.remove('is-processing');
                });
            } else {
                isBookingProcessing = false;
                btnVoiceBooking.classList.remove('is-processing');
            }
        };

        // Start listening
        bookingRecognition.start();
    }

    if (btnVoiceBooking) {
        btnVoiceBooking.addEventListener('click', startBookingVoiceChat);
    }

        function resetInputHeight() {
        // Reset textarea height back to a single row
        botInputField.style.height = 'auto';
        // Force a reflow so the scrollHeight resets properly
        void botInputField.scrollHeight;
    }

    async function handleChatSend() {
        const text = botInputField.value.trim();
        if (text) {
            appendMessage(text, 'user');
            botInputField.value = '';
            // Reset the textarea height after clearing
            resetInputHeight();
            await generateBotReply(text);
        }
    }

    if (botSendBtn && botInputField) {
        botSendBtn.addEventListener('click', handleChatSend);
        botInputField.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleChatSend();
        });
    }

    // Prompt chips handlers
    document.querySelectorAll('.prompt-chip').forEach(chip => {
        chip.addEventListener('click', async () => {
            const query = chip.textContent;
            appendMessage(query, 'user');
            await generateBotReply(query);
        });
    });

});
