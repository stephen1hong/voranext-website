// ========================================
// Voranex.ai — Script
// ========================================

// ========================================
// ANTI-REDIRECT PROTECTION
// Prevents malicious redirects and monitors suspicious activity
// ========================================
(function() {
    'use strict';

    // Whitelist of allowed domains for any future external links
    const ALLOWED_DOMAINS = [
        'www.voranex.ai',
        'voranex.ai',
        'github.com'
    ];

    // Block unauthorized window.open
    const originalWindowOpen = window.open;
    window.open = function(...args) {
        console.warn('Blocked window.open attempt:', args);
        return null;
    };

    // Block unauthorized location changes
    let isInternalNavigation = false;
    const originalPushState = history.pushState;
    const originalReplaceState = history.replaceState;

    history.pushState = function(...args) {
        if (!isInternalNavigation) {
            console.warn('Blocked unauthorized history.pushState');
            return;
        }
        return originalPushState.apply(this, args);
    };

    history.replaceState = function(...args) {
        if (!isInternalNavigation) {
            console.warn('Blocked unauthorized history.replaceState');
            return;
        }
        return originalReplaceState.apply(this, args);
    };

    // Monitor and validate all link clicks
    document.addEventListener('click', function(e) {
        const link = e.target.closest('a');
        if (link && link.href) {
            const url = new URL(link.href, window.location.origin);

            // Allow anchor links on same page
            if (url.hash && url.pathname === window.location.pathname) {
                return; // Internal navigation is OK
            }

            // Block external redirects
            if (url.hostname !== window.location.hostname) {
                if (!ALLOWED_DOMAINS.includes(url.hostname)) {
                    e.preventDefault();
                    console.error('Blocked unauthorized external redirect to:', url.href);
                    alert('Security: External navigation blocked');
                    return false;
                }
            }
        }
    }, true);

    // Block meta refresh attempts
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            mutation.addedNodes.forEach(function(node) {
                if (node.nodeName === 'META' && node.httpEquiv === 'refresh') {
                    node.remove();
                    console.error('Blocked malicious meta refresh redirect');
                }
            });
        });
    });

    observer.observe(document.documentElement, {
        childList: true,
        subtree: true
    });

    // Monitor for suspicious iframe injections
    setInterval(function() {
        const iframes = document.querySelectorAll('iframe');
        iframes.forEach(function(iframe) {
            // Remove any iframes not from allowed sources
            const src = iframe.src || '';
            if (src && !ALLOWED_DOMAINS.some(domain => src.includes(domain))) {
                iframe.remove();
                console.error('Removed suspicious iframe:', src);
            }
        });
    }, 2000);

    console.log('🔒 Anti-redirect protection active');
})();

document.addEventListener('DOMContentLoaded', () => {

    // ---- Navbar scroll effect ----
    const navbar = document.getElementById('navbar');
    let lastScroll = 0;

    window.addEventListener('scroll', () => {
        const currentScroll = window.scrollY;
        navbar.classList.toggle('scrolled', currentScroll > 50);

        // Hide navbar on scroll down, show on scroll up
        if (currentScroll > 300) {
            if (currentScroll > lastScroll) {
                navbar.style.transform = 'translateY(-100%)';
            } else {
                navbar.style.transform = 'translateY(0)';
            }
        } else {
            navbar.style.transform = 'translateY(0)';
        }
        lastScroll = currentScroll;
    });

    // ---- Mobile menu toggle ----
    const mobileToggle = document.getElementById('mobileToggle');
    const navLinks = document.querySelector('.nav-links');
    let menuOpen = false;

    mobileToggle.addEventListener('click', () => {
        menuOpen = !menuOpen;
        navLinks.classList.toggle('mobile-open', menuOpen);
        mobileToggle.classList.toggle('active', menuOpen);

        // Prevent body scroll when menu is open
        document.body.style.overflow = menuOpen ? 'hidden' : '';
    });

    // Close mobile menu on link click
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            if (menuOpen) {
                menuOpen = false;
                navLinks.classList.remove('mobile-open');
                mobileToggle.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    });

    // Close mobile menu on outside click
    document.addEventListener('click', (e) => {
        if (menuOpen && !navLinks.contains(e.target) && !mobileToggle.contains(e.target)) {
            menuOpen = false;
            navLinks.classList.remove('mobile-open');
            mobileToggle.classList.remove('active');
            document.body.style.overflow = '';
        }
    });

    // ---- Dropdown menu toggle (for mobile/touch devices) ----
    const dropdownToggles = document.querySelectorAll('.dropdown-toggle');
    dropdownToggles.forEach(toggle => {
        toggle.addEventListener('click', (e) => {
            // On mobile, toggle dropdown on click
            if (window.innerWidth <= 768) {
                e.preventDefault();
                const dropdown = toggle.closest('.nav-dropdown');
                const menu = dropdown.querySelector('.dropdown-menu');
                const isOpen = menu.style.display === 'block';

                // Close all other dropdowns
                document.querySelectorAll('.dropdown-menu').forEach(m => {
                    m.style.display = 'none';
                });

                // Toggle current dropdown
                menu.style.display = isOpen ? 'none' : 'block';
                menu.style.opacity = isOpen ? '0' : '1';
                menu.style.visibility = isOpen ? 'hidden' : 'visible';
            }
        });
    });

    // Close dropdowns on outside click
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.nav-dropdown')) {
            document.querySelectorAll('.dropdown-menu').forEach(menu => {
                menu.style.display = '';
                menu.style.opacity = '';
                menu.style.visibility = '';
            });
        }
    });

    // ---- Active nav link on scroll ----
    const sections = document.querySelectorAll('section[id]');

    function updateActiveNav() {
        const scrollY = window.scrollY + 120;
        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');
            const link = document.querySelector(`.nav-links a[href="#${id}"]`);
            if (link) {
                if (scrollY >= top && scrollY < top + height) {
                    link.classList.add('active');
                } else {
                    link.classList.remove('active');
                }
            }
        });
    }

    window.addEventListener('scroll', updateActiveNav);

    // ---- Scroll-based fade-in animations ----
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll(
        '.service-card, .step, .highlight, .about-content, .about-visual, .contact-info, .contact-form-wrapper, .hero-logo, .hero-badge, .hero-stats, .section-header'
    ).forEach((el, index) => {
        el.classList.add('fade-in');
        el.style.transitionDelay = `${index * 0.05}s`;
        observer.observe(el);
    });

    // Stagger service card animations
    document.querySelectorAll('.service-card').forEach((card, index) => {
        card.style.transitionDelay = `${index * 0.15}s`;
    });

    // Stagger step animations
    document.querySelectorAll('.step').forEach((step, index) => {
        step.style.transitionDelay = `${index * 0.2}s`;
    });

    // ---- Animated stat counters ----
    const statNumbers = document.querySelectorAll('.stat-number');
    let statsCounted = false;

    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !statsCounted) {
                statsCounted = true;
                animateStats();
            }
        });
    }, { threshold: 0.5 });

    const statsSection = document.querySelector('.hero-stats');
    if (statsSection) statsObserver.observe(statsSection);

    function animateStats() {
        statNumbers.forEach(stat => {
            const text = stat.textContent.trim();
            const match = text.match(/^(\d+)/);
            if (match) {
                const target = parseInt(match[1]);
                const suffix = text.replace(match[1], '');
                let current = 0;
                const duration = 1500;
                const step = target / (duration / 16);

                const counter = setInterval(() => {
                    current += step;
                    if (current >= target) {
                        current = target;
                        clearInterval(counter);
                    }
                    stat.textContent = Math.floor(current) + suffix;
                }, 16);
            }
        });
    }

    // ---- Typing effect for hero heading ----
    const heroH1 = document.querySelector('.hero h1');
    if (heroH1) {
        heroH1.style.opacity = '0';
        heroH1.style.transform = 'translateY(20px)';

        setTimeout(() => {
            heroH1.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
            heroH1.style.opacity = '1';
            heroH1.style.transform = 'translateY(0)';
        }, 300);
    }

    // ---- Parallax glow effect on mouse move ----
    const heroSection = document.querySelector('.hero');
    const glows = document.querySelectorAll('.glow');

    if (heroSection && glows.length) {
        heroSection.addEventListener('mousemove', (e) => {
            const rect = heroSection.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;

            glows.forEach((glow, i) => {
                const speed = (i + 1) * 20;
                glow.style.transform = `translate(${x * speed}px, ${y * speed}px)`;
            });
        });

        heroSection.addEventListener('mouseleave', () => {
            glows.forEach(glow => {
                glow.style.transition = 'transform 0.5s ease';
                glow.style.transform = 'translate(0, 0)';
                setTimeout(() => { glow.style.transition = ''; }, 500);
            });
        });
    }

    // ---- Service card tilt on hover ----
    document.querySelectorAll('.service-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width;
            const y = (e.clientY - rect.top) / rect.height;
            const rotateX = (y - 0.5) * -8;
            const rotateY = (x - 0.5) * 8;

            card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(800px) rotateX(0) rotateY(0) translateY(0)';
        });
    });

    // ---- Smooth scroll for anchor links ----
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = anchor.getAttribute('href');
            if (targetId === '#') return;
            const target = document.querySelector(targetId);
            if (target) {
                const navHeight = navbar.offsetHeight;
                const targetPos = target.getBoundingClientRect().top + window.scrollY - navHeight;
                window.scrollTo({ top: targetPos, behavior: 'smooth' });
            }
        });
    });

    // ---- Form validation & submission ----
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        const inputs = contactForm.querySelectorAll('input, select, textarea');

        // Real-time validation styling
        inputs.forEach(input => {
            input.addEventListener('blur', () => {
                if (input.required && !input.value.trim()) {
                    input.style.borderColor = '#ef4444';
                } else if (input.type === 'email' && input.value && !isValidEmail(input.value)) {
                    input.style.borderColor = '#ef4444';
                } else {
                    input.style.borderColor = '';
                }
            });

            input.addEventListener('input', () => {
                input.style.borderColor = '';
            });
        });

        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Validate email
            const emailInput = contactForm.querySelector('input[type="email"]');
            if (emailInput && !isValidEmail(emailInput.value)) {
                emailInput.style.borderColor = '#ef4444';
                emailInput.focus();
                return;
            }

            const btn = contactForm.querySelector('button[type="submit"]');
            const originalText = btn.innerHTML;
            btn.innerHTML = '<span class="btn-spinner"></span> Sending...';
            btn.disabled = true;

            try {
                const formData = new FormData(contactForm);
                const response = await fetch(contactForm.action, {
                    method: 'POST',
                    body: formData
                });

                const result = await response.json();

                if (result.success) {
                    // Success message
                    btn.innerHTML = '✓ Message Sent Successfully!';
                    btn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
                    contactForm.reset();

                    setTimeout(() => {
                        btn.innerHTML = originalText;
                        btn.style.background = '';
                        btn.disabled = false;
                    }, 4000);
                } else {
                    throw new Error('Form submission failed');
                }
            } catch (error) {
                // Error message
                btn.innerHTML = '✗ Failed to send. Please try again or email us directly.';
                btn.style.background = 'linear-gradient(135deg, #ef4444, #f97316)';

                setTimeout(() => {
                    btn.innerHTML = originalText;
                    btn.style.background = '';
                    btn.disabled = false;
                }, 4000);
            }
        });
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    // ---- Back to top (keyboard shortcut) ----
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Home') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });

    // ========================================
    // Demo Chat Functionality
    // ========================================

    // Scripted demonstration responses — illustrative clinical workflow examples
    // All patient names, dates, and clinical details are fictional.
    const mockResponses = {
        "summarize the patient record": {
            answer: "**Patient Record Summary — Illustrative Example**\n\n**Patient:** Jane Doe (fictional), 67 years old\n**Record Span:** 2021-01-15 to 2024-03-22 (14 encounters across 3 facilities)\n\n**Active Problem List (extracted from records):**\n• Type 2 Diabetes Mellitus — documented since 2021\n• Hypertension — documented since 2019\n• Chronic Kidney Disease, Stage 3a — first noted 2022-06-10\n\n**Recent Clinical Summary:**\nMost recent encounter (2024-03-22) documents stable blood pressure, HbA1c of 7.2%, and eGFR of 52 mL/min. Referring physician recommended nephrology follow-up.\n\n**Note:** This is an illustrative example of clinical document summarization. Actual summaries would be generated from connected patient records and should be verified by a qualified clinician.",
            sources: ["Illustrative Source: EHR Encounter Notes", "Illustrative Source: Lab Results Panel"]
        },
        "reconstruct the patient timeline": {
            answer: "**Patient Timeline Reconstruction — Illustrative Example**\n\n**Patient:** John Smith (fictional)\n**Records Analyzed:** 23 documents across 4 providers\n\n**Reconstructed Timeline:**\n• **2020-03-10** — Initial presentation: chest discomfort during exercise. ECG normal. (Source: Primary Care Note)\n• **2020-05-18** — Stress test: borderline findings. Referred to cardiology. (Source: Cardiology Referral)\n• **2020-07-02** — Cardiology consult: started on statin therapy. (Source: Cardiology Note)\n• **2021-01-14** — Follow-up: lipid panel improved. Continued current regimen. (Source: Lab Report)\n• **2021-09-22** — ER visit: acute chest pain. Troponin negative. Discharged. (Source: ED Summary)\n• **2022-02-11** — Annual physical: new finding of elevated fasting glucose. (Source: Primary Care Note)\n\n**Gaps Identified:**\n• No documented cardiology follow-up between 2021-01 and 2021-09.\n• ER discharge summary not forwarded to primary care provider.\n\n**Note:** This is an illustrative example of patient timeline reconstruction. All names, dates, and clinical details are fictional.",
            sources: ["Illustrative Source: Primary Care Notes", "Illustrative Source: Cardiology Records", "Illustrative Source: ED Summary"]
        },
        "check for medication discrepancies": {
            answer: "**Medication Documentation Discrepancy Report — Illustrative Example**\n\n**Patient:** Mary Johnson (fictional)\n**Records Compared:** Primary care medication list vs. hospital discharge summary vs. pharmacy fill records\n\n**Discrepancies Detected:**\n\n1. **Metformin Dosage Conflict**\n   • Primary care note (2024-01-15): Metformin 500 mg twice daily\n   • Hospital discharge (2024-02-20): Metformin 1000 mg twice daily\n   • Status: Dosage increase not reflected in primary care record\n   • Flagged for clinician review\n\n2. **Missing Medication**\n   • Lisinopril 10 mg daily appears in pharmacy records but is absent from the hospital discharge medication list\n   • Status: Possible omission during discharge reconciliation\n   • Flagged for clinician review\n\n3. **Discontinued Medication Still Listed**\n   • Atorvastatin 40 mg was discontinued per cardiology note (2023-11-05) but remains on the primary care active medication list\n   • Status: Record update may be needed\n\n**Note:** This is an illustrative example of medication discrepancy detection. All patient names, medications, and details are fictional. Discrepancy findings require verification by a qualified clinician.",
            sources: ["Illustrative Source: PCP Medication List", "Illustrative Source: Discharge Summary", "Illustrative Source: Pharmacy Records"]
        },
        "find supporting clinical evidence": {
            answer: "**Evidence Retrieval and Provenance — Illustrative Example**\n\n**Query:** Supporting evidence for CKD Stage 3a diagnosis\n**Patient:** Jane Doe (fictional)\n\n**Evidence Retrieved:**\n\n1. **Lab Result — eGFR Trend**\n   • 2022-06-10: eGFR 58 mL/min (Source: Regional Lab Report, page 2)\n   • 2022-12-15: eGFR 55 mL/min (Source: Annual Lab Panel, page 1)\n   • 2023-06-20: eGFR 53 mL/min (Source: Nephrology Lab Order, page 1)\n   • Interpretation: Sustained eGFR 45-59 over >90 days consistent with Stage 3a\n\n2. **Clinical Note Reference**\n   • 2022-08-14: \"Assessment: CKD Stage 3a, likely secondary to long-standing hypertension and diabetes.\" (Source: Nephrology Consult Note, paragraph 3)\n\n3. **Supporting Documentation**\n   • Urinalysis (2022-06-10): Microalbuminuria detected (Source: Lab Report, page 3)\n   • Renal ultrasound (2022-09-01): Normal kidney size bilaterally (Source: Radiology Report)\n\n**Provenance:** Each finding is linked to its source document, page, and date for verification.\n\n**Note:** This is an illustrative example of evidence retrieval with source provenance. All clinical details are fictional.",
            sources: ["Illustrative Source: Lab Reports", "Illustrative Source: Nephrology Consult", "Illustrative Source: Radiology Report"]
        },
        "flag uncertain findings for review": {
            answer: "**Uncertain Findings — Flagged for Human Review — Illustrative Example**\n\n**Patient:** Robert Chen (fictional)\n**Records Analyzed:** 18 documents\n\n**Findings Requiring Clinician Review:**\n\n1. **Conflicting Allergy Documentation** (Confidence: Low)\n   • Primary care record lists penicillin allergy (reaction: rash)\n   • Surgical pre-op note states \"No Known Drug Allergies\"\n   • Recommendation: Verify allergy status with patient before prescribing\n\n2. **Ambiguous Lab Interpretation** (Confidence: Medium)\n   • TSH 5.2 mIU/L noted in two consecutive panels\n   • One provider note documents \"thyroid function normal\"; another notes \"borderline hypothyroidism — monitor\"\n   • Recommendation: Clinical judgment needed on whether treatment is indicated\n\n3. **Incomplete Follow-Up** (Confidence: High — gap confirmed)\n   • Imaging report (2023-04-15) recommends follow-up CT in 6 months\n   • No subsequent imaging found in available records through 2024-03\n   • Recommendation: Confirm whether follow-up imaging was completed elsewhere\n\n**Note:** This is an illustrative example of how AI-assisted analysis flags uncertain or conflicting findings for human review. All patient names and clinical details are fictional. Flagged findings require verification by a qualified clinician.",
            sources: ["Illustrative Source: PCP Records", "Illustrative Source: Surgical Pre-Op", "Illustrative Source: Lab Panels", "Illustrative Source: Radiology Report"]
        },
        "show clinical document analysis": {
            answer: "**Clinical Document Analysis — Illustrative Example**\n\n**Document:** Discharge Summary — Regional Medical Center (fictional)\n**Patient:** Sarah Williams (fictional)\n**Processed:** 4 pages, mixed structured and narrative text\n\n**Extracted Information:**\n\n**Admission Details:**\n• Date: 2024-01-10 | Discharge: 2024-01-14\n• Admitting Diagnosis: Community-acquired pneumonia\n• Attending: Dr. A. Patel (fictional)\n\n**Clinical Findings (structured from narrative):**\n• Presenting symptoms: Cough, fever (38.9°C), shortness of breath\n• Chest X-ray: Right lower lobe infiltrate\n• Blood cultures: No growth at 48 hours\n\n**Medications at Discharge:**\n• Amoxicillin-clavulanate 875/125 mg — 7-day course\n• Acetaminophen as needed for fever\n\n**Follow-Up Instructions:**\n• Primary care visit within 7 days\n• Repeat chest X-ray in 4-6 weeks\n\n**Document Quality Notes:**\n• Allergies section: Not documented in this summary\n• Home medication list: Not included — may need reconciliation with pharmacy records\n\n**Note:** This is an illustrative example of clinical document structuring and information extraction. All names and clinical details are fictional.",
            sources: ["Illustrative Source: Discharge Summary", "Illustrative Source: Radiology Report"]
        },
        "analyze longitudinal record": {
            answer: "**Longitudinal Record Analysis — Illustrative Example**\n\n**Patient:** David Park (fictional)\n**Record Span:** 2019-2024 | 31 documents across 5 providers\n\n**Key Longitudinal Findings:**\n\n**Diabetes Management Trend:**\n• HbA1c: 6.8% (2019) → 7.4% (2021) → 8.1% (2023) → 7.6% (2024)\n• Medications adjusted from monotherapy to dual therapy in 2022\n• Pattern suggests gradual progression followed by improved control after treatment change\n\n**Blood Pressure Trend:**\n• Averaged 128/82 (2019-2020) → 142/88 (2022) → 134/80 (2024)\n• Antihypertensive added in 2022; dose increased in 2023\n\n**Care Coordination Observations:**\n• Endocrinology referral recommended (2022-03) — first endocrinology visit documented 2022-09 (6-month gap)\n• Three different primary care providers over 5-year span\n• Medication lists inconsistent between two of the three PCPs\n\n**Note:** This is an illustrative example of longitudinal record analysis. All patient names, dates, and clinical values are fictional. Findings require verification by a qualified clinician.",
            sources: ["Illustrative Source: PCP Records (3 providers)", "Illustrative Source: Endocrinology Notes", "Illustrative Source: Lab Panels"]
        }
    };

    // Match a scripted response based on query keywords
    function getMockResponse(query) {
        const q = query.toLowerCase().trim();

        // Keyword-to-key mapping for flexible matching
        const keywordMap = [
            { keywords: ["summarize", "summary", "patient record", "record summary"], key: "summarize the patient record" },
            { keywords: ["timeline", "reconstruct", "chronolog", "history"], key: "reconstruct the patient timeline" },
            { keywords: ["medication", "discrepan", "reconcil", "med list", "prescri"], key: "check for medication discrepancies" },
            { keywords: ["evidence", "provenance", "diagnosis", "supporting", "source"], key: "find supporting clinical evidence" },
            { keywords: ["uncertain", "flag", "review", "conflicting", "ambiguous"], key: "flag uncertain findings for review" },
            { keywords: ["document analysis", "extract", "structur", "discharge", "clinical document"], key: "show clinical document analysis" },
            { keywords: ["longitudinal", "trend", "long-term", "over time", "progression"], key: "analyze longitudinal record" }
        ];

        // Check for exact key match first
        for (const [key, response] of Object.entries(mockResponses)) {
            if (q.includes(key) || key.includes(q)) {
                return response;
            }
        }

        // Check for keyword matches
        for (const mapping of keywordMap) {
            if (mapping.keywords.some(kw => q.includes(kw))) {
                return mockResponses[mapping.key];
            }
        }

        // Default response for unrecognized queries
        return {
            answer: "This scripted demonstration includes a limited set of predefined responses that illustrate clinical document workflows.\n\nPlease try one of the example questions to see illustrations of:\n• Patient record summarization\n• Timeline reconstruction\n• Medication discrepancy detection\n• Evidence retrieval and provenance\n• Flagging uncertain findings for human review\n• Clinical document analysis\n• Longitudinal record analysis\n\nIn a production system, AI agents would process connected clinical documents and return evidence-linked findings for clinician review.",
            sources: ["Demonstration Response"]
        };
    }

    // Add message to chat
    function addMessage(content, isUser = false, sources = null) {
        const messagesContainer = document.getElementById('chatMessages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message message-${isUser ? 'user' : 'assistant'}`;

        const avatarDiv = document.createElement('div');
        avatarDiv.className = 'message-avatar';
        avatarDiv.innerHTML = isUser
            ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>'
            : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';

        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';

        // Render message content
        if (isUser) {
            // User input: safe text rendering only
            const p = document.createElement('p');
            p.textContent = content;
            contentDiv.appendChild(p);
        } else {
            // Trusted scripted responses: allow formatting
            const paragraphs = content.split('\n\n');
            paragraphs.forEach(para => {
                const p = document.createElement('p');
                p.innerHTML = para.replace(/\n/g, '<br>');
                contentDiv.appendChild(p);
            });
        }

        // Add sources if provided
        if (sources && sources.length > 0) {
            const sourcesDiv = document.createElement('div');
            sourcesDiv.className = 'message-sources';

            const sourcesTitle = document.createElement('div');
            sourcesTitle.className = 'message-sources-title';
            sourcesTitle.textContent = 'Sources';
            sourcesDiv.appendChild(sourcesTitle);

            const sourcesContainer = document.createElement('div');
            sources.forEach(source => {
                const sourceTag = document.createElement('span');
                sourceTag.className = 'source-tag';
                sourceTag.textContent = source;
                sourcesContainer.appendChild(sourceTag);
            });
            sourcesDiv.appendChild(sourcesContainer);
            contentDiv.appendChild(sourcesDiv);
        }

        messageDiv.appendChild(avatarDiv);
        messageDiv.appendChild(contentDiv);
        messagesContainer.appendChild(messageDiv);

        // Scroll to bottom
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    // Show typing indicator
    function showTypingIndicator() {
        const messagesContainer = document.getElementById('chatMessages');
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message message-assistant';
        typingDiv.id = 'typingIndicator';

        const avatarDiv = document.createElement('div');
        avatarDiv.className = 'message-avatar';
        avatarDiv.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';

        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';

        const typingAnimation = document.createElement('div');
        typingAnimation.className = 'message-typing';
        typingAnimation.innerHTML = '<span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span>';
        contentDiv.appendChild(typingAnimation);

        typingDiv.appendChild(avatarDiv);
        typingDiv.appendChild(contentDiv);
        messagesContainer.appendChild(typingDiv);

        // Scroll to bottom
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    // Remove typing indicator
    function removeTypingIndicator() {
        const typingIndicator = document.getElementById('typingIndicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    // Clear all previous messages
    function clearPreviousMessages() {
        const messagesContainer = document.getElementById('chatMessages');
        // Remove all messages
        messagesContainer.innerHTML = '';
    }

    // Handle sending message
    async function sendMessage(query) {
        if (!query.trim()) return;

        const chatInput = document.getElementById('chatInput');
        const sendBtn = document.getElementById('chatSendBtn');

        // Clear previous Q&A pairs
        clearPreviousMessages();

        // Disable input
        chatInput.disabled = true;
        sendBtn.disabled = true;

        // Add user message
        addMessage(query, true);

        // Clear input
        chatInput.value = '';

        // Show typing indicator
        showTypingIndicator();

        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 1000));

        // Remove typing indicator
        removeTypingIndicator();

        // Get mock response
        const response = getMockResponse(query);

        // Add assistant message
        addMessage(response.answer, false, response.sources);

        // Re-enable input
        chatInput.disabled = false;
        sendBtn.disabled = false;
        chatInput.focus();
    }

    // Initialize demo chat
    function initDemoChat() {
        const chatInput = document.getElementById('chatInput');
        const sendBtn = document.getElementById('chatSendBtn');
        const exampleBtns = document.querySelectorAll('.example-btn');

        // Handle send button click
        if (sendBtn) {
            sendBtn.addEventListener('click', () => {
                const query = chatInput.value;
                sendMessage(query);
            });
        }

        // Handle enter key
        if (chatInput) {
            chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    const query = chatInput.value;
                    sendMessage(query);
                }
            });
        }

        // Handle example buttons
        exampleBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const question = btn.getAttribute('data-question');
                sendMessage(question);
            });
        });
    }

    // Initialize demo tabs
    function initDemoTabs() {
        const demoTabs = document.querySelectorAll('.demo-tab');
        const chatDemo = document.getElementById('chatDemo');
        const videoDemo = document.getElementById('videoDemo');

        demoTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const demoType = tab.getAttribute('data-demo');

                // Update active tab
                demoTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');

                // Show/hide demo containers
                if (demoType === 'chat') {
                    chatDemo.style.display = 'grid';
                    videoDemo.style.display = 'none';
                    // Pause video when switching away
                    const video = videoDemo.querySelector('video');
                    if (video) video.pause();
                } else if (demoType === 'video') {
                    chatDemo.style.display = 'none';
                    videoDemo.style.display = 'block';
                }
            });
        });
    }

    // Initialize demo tabs and chat when ready
    initDemoTabs();
    initDemoChat();

    // ---- Logo lightbox modal ----
    const logoModal = document.getElementById('logoModal');
    if (logoModal) {
        const openModal = (e) => {
            e.preventDefault();
            logoModal.classList.add('active');
        };

        const navLogoLink = document.getElementById('navLogoLink');
        const footerLogoLink = document.getElementById('footerLogoLink');
        const logoModalClose = document.getElementById('logoModalClose');
        const logoModalContent = logoModal.querySelector('.logo-modal-content');

        if (navLogoLink) navLogoLink.addEventListener('click', openModal);
        if (footerLogoLink) footerLogoLink.addEventListener('click', openModal);

        logoModal.addEventListener('click', () => {
            logoModal.classList.remove('active');
        });

        if (logoModalContent) {
            logoModalContent.addEventListener('click', (e) => {
                e.stopPropagation();
            });
        }

        if (logoModalClose) {
            logoModalClose.addEventListener('click', () => {
                logoModal.classList.remove('active');
            });
        }
    }

});
