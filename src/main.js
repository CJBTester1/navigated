/**
 * Navigated — "Chart Your Own Course" Redesign
 * main.js
 *
 * Features:
 *   1. Theme toggle (light/dark) — persists to localStorage
 *   2. Sticky header shadow on scroll
 *   3. Tool filter tabs
 *   4. Mobile hamburger menu
 *   5. Email subscribe form
 *   6. Smooth scroll for nav anchor links
 *   7. prefers-reduced-motion detection
 *   8. Intersection Observer scroll-reveal animations
 */

(function () {
  'use strict';

  /* ----------------------------------------------------------
     HELPERS
  ---------------------------------------------------------- */

  /**
   * Returns true when the user prefers reduced motion.
   */
  function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /* ----------------------------------------------------------
     1. THEME TOGGLE
  ---------------------------------------------------------- */
  function initTheme() {
    const html         = document.documentElement;
    const toggleBtn    = document.getElementById('theme-toggle');
    const STORAGE_KEY  = 'navigated-theme';

    /**
     * Resolve the initial theme:
     *   1. localStorage value wins
     *   2. system preference
     *   3. default: light
     */
    function resolveInitialTheme() {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === 'dark' || stored === 'light') return stored;
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
      return 'light';
    }

    function applyTheme(theme) {
      html.setAttribute('data-theme', theme);
      if (toggleBtn) {
        const isDark = theme === 'dark';
        toggleBtn.setAttribute('aria-pressed', String(isDark));
        toggleBtn.setAttribute(
          'aria-label',
          isDark ? 'Switch to light mode' : 'Switch to dark mode'
        );
      }
    }

    function toggleTheme() {
      const current = html.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next    = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem(STORAGE_KEY, next); } catch (_) {}
    }

    // Apply on load
    applyTheme(resolveInitialTheme());

    if (toggleBtn) {
      toggleBtn.addEventListener('click', toggleTheme);
    }

    // Respond to system preference changes (no stored preference)
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
      if (!localStorage.getItem(STORAGE_KEY)) {
        applyTheme(e.matches ? 'dark' : 'light');
      }
    });
  }

  /* ----------------------------------------------------------
     2. STICKY HEADER SHADOW ON SCROLL
  ---------------------------------------------------------- */
  function initStickyHeader() {
    const header = document.getElementById('site-header');
    if (!header) return;

    function onScroll() {
      if (window.scrollY > 8) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll(); // run once on load
  }

  /* ----------------------------------------------------------
     3. MOBILE HAMBURGER MENU
  ---------------------------------------------------------- */
  function initMobileMenu() {
    const hamburger = document.getElementById('hamburger');
    const nav       = document.getElementById('primary-nav');
    if (!hamburger || !nav) return;

    function openMenu() {
      nav.classList.add('is-open');
      hamburger.classList.add('is-open');
      hamburger.setAttribute('aria-expanded', 'true');
      hamburger.setAttribute('aria-label', 'Close navigation menu');
    }

    function closeMenu() {
      nav.classList.remove('is-open');
      hamburger.classList.remove('is-open');
      hamburger.setAttribute('aria-expanded', 'false');
      hamburger.setAttribute('aria-label', 'Open navigation menu');
    }

    function toggleMenu() {
      const isOpen = nav.classList.contains('is-open');
      isOpen ? closeMenu() : openMenu();
    }

    hamburger.addEventListener('click', toggleMenu);

    // Close on anchor-link click (mobile navigation)
    nav.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    // Close on Escape key
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        closeMenu();
        hamburger.focus();
      }
    });

    // Close on click outside
    document.addEventListener('click', function (e) {
      if (
        nav.classList.contains('is-open') &&
        !nav.contains(e.target) &&
        !hamburger.contains(e.target)
      ) {
        closeMenu();
      }
    });
  }

  /* ----------------------------------------------------------
     4. TOOL FILTER TABS
  ---------------------------------------------------------- */
  function initToolFilters() {
    var carousel = document.getElementById('tools-carousel');
    var track = document.getElementById('tools-track');
    var liveRegion = document.getElementById('tools-live-region');
    var dotsContainer = document.getElementById('carousel-dots');
    var prevBtn = document.querySelector('.carousel-btn--prev');
    var nextBtn = document.querySelector('.carousel-btn--next');
    var tabsContainer = document.querySelector('.filter-tabs');

    if (!carousel || !track) return;

    var tabs = tabsContainer ? tabsContainer.querySelectorAll('.filter-tab') : [];
    var slides = track.querySelectorAll('.carousel-slide');
    var currentIndex = 0;
    var slidesPerView = getSlidesPerView();
    var activeFilter = 'all';

    function getSlidesPerView() {
      var width = window.innerWidth;
      if (width <= 640) return 1;
      if (width <= 1024) return 2;
      return 4;
    }

    function getVisibleSlides() {
      if (activeFilter === 'all') {
        return Array.from(slides);
      }
      return Array.from(slides).filter(function(slide) {
        return slide.getAttribute('data-category') === activeFilter;
      });
    }

    function getMaxIndex() {
      var visible = getVisibleSlides();
      return Math.max(0, visible.length - slidesPerView);
    }

    function updateCarousel() {
      var slideWidth = slides[0] ? slides[0].offsetWidth : 280;
      var gap = 24; // --space-5
      var offset = currentIndex * (slideWidth + gap);
      track.style.transform = 'translateX(-' + offset + 'px)';

      // Update button states
      if (prevBtn) prevBtn.disabled = currentIndex === 0;
      if (nextBtn) nextBtn.disabled = currentIndex >= getMaxIndex();

      updateDots();
    }

    function createDots() {
      if (!dotsContainer) return;
      dotsContainer.innerHTML = '';
      var totalDots = getMaxIndex() + 1;
      
      for (var i = 0; i < totalDots; i++) {
        var dot = document.createElement('button');
        dot.className = 'carousel-dot' + (i === currentIndex ? ' active' : '');
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
        dot.setAttribute('data-index', i);
        dot.addEventListener('click', function() {
          currentIndex = parseInt(this.getAttribute('data-index'));
          updateCarousel();
        });
        dotsContainer.appendChild(dot);
      }
    }

    function updateDots() {
      if (!dotsContainer) return;
      var dots = dotsContainer.querySelectorAll('.carousel-dot');
      dots.forEach(function(dot, i) {
        if (i === currentIndex) {
          dot.classList.add('active');
          dot.setAttribute('aria-selected', 'true');
        } else {
          dot.classList.remove('active');
          dot.setAttribute('aria-selected', 'false');
        }
      });
    }

    function applyFilter(filter) {
      activeFilter = filter;
      var matchCount = 0;
      var firstMatchIndex = -1;
      var lastMatchIndex = -1;

      slides.forEach(function(slide, index) {
        var category = slide.getAttribute('data-category') || '';
        var isMatch = filter === 'all' || category === filter;

        if (isMatch) {
          slide.classList.remove('is-blurred');
          matchCount++;
          if (firstMatchIndex === -1) firstMatchIndex = index;
          lastMatchIndex = index;
        } else {
          slide.classList.add('is-blurred');
        }
      });

      // Calculate position to center matching tools
      if (filter !== 'all' && firstMatchIndex >= 0) {
        var categoryCount = lastMatchIndex - firstMatchIndex + 1;
        
        // If category fits in viewport, center it
        if (categoryCount <= slidesPerView) {
          // Center the group by offsetting to show some context
          var centerOffset = Math.floor((slidesPerView - categoryCount) / 2);
          currentIndex = Math.max(0, firstMatchIndex - centerOffset);
        } else {
          // Category is larger than viewport, just show from start
          currentIndex = firstMatchIndex;
        }
        
        // Ensure we don't scroll past the end
        var maxIndex = Math.max(0, slides.length - slidesPerView);
        currentIndex = Math.min(currentIndex, maxIndex);
      } else {
        currentIndex = 0;
      }

      createDots();
      updateCarousel();

      // Announce to screen readers
      if (liveRegion) {
        var message = filter === 'all' 
          ? 'Showing all ' + slides.length + ' tools'
          : 'Showing ' + matchCount + ' tools in ' + filter.replace(/-/g, ' ');
        liveRegion.textContent = message;
      }
    }

    // Navigation buttons
    if (prevBtn) {
      prevBtn.addEventListener('click', function() {
        if (currentIndex > 0) {
          currentIndex--;
          updateCarousel();
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function() {
        if (currentIndex < getMaxIndex()) {
          currentIndex++;
          updateCarousel();
        }
      });
    }

    // Filter tabs
    tabs.forEach(function(tab) {
      tab.addEventListener('click', function() {
        tabs.forEach(function(t) {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');

        var filter = tab.getAttribute('data-filter') || 'all';
        applyFilter(filter);
      });
    });

    // Keyboard navigation for tabs
    if (tabsContainer) {
      tabsContainer.addEventListener('keydown', function(e) {
        var tabArray = Array.from(tabs);
        var index = tabArray.indexOf(document.activeElement);
        if (index === -1) return;

        var next = -1;
        if (e.key === 'ArrowRight') next = (index + 1) % tabArray.length;
        if (e.key === 'ArrowLeft') next = (index - 1 + tabArray.length) % tabArray.length;
        if (e.key === 'Home') next = 0;
        if (e.key === 'End') next = tabArray.length - 1;

        if (next !== -1) {
          e.preventDefault();
          tabArray[next].focus();
          tabArray[next].click();
        }
      });
    }

    // Keyboard navigation for carousel
    carousel.addEventListener('keydown', function(e) {
      if (e.key === 'ArrowLeft' && currentIndex > 0) {
        currentIndex--;
        updateCarousel();
      } else if (e.key === 'ArrowRight' && currentIndex < getMaxIndex()) {
        currentIndex++;
        updateCarousel();
      }
    });

    // Handle resize
    var resizeTimeout;
    window.addEventListener('resize', function() {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(function() {
        slidesPerView = getSlidesPerView();
        currentIndex = Math.min(currentIndex, getMaxIndex());
        createDots();
        updateCarousel();
      }, 150);
    });

    // Initialize
    createDots();
    updateCarousel();
  }

  /* ----------------------------------------------------------
     5. SUBSCRIBE FORM
  ---------------------------------------------------------- */
  var NEWSLETTER_COMING_SOON =
    'Newsletter coming soon. Sign-ups are not open yet, so no email address was saved.';

  // Newsletter and waitlist sign-ups are not wired to any service yet. This
  // makes sure the confirmation text never claims anyone has subscribed.
  function showComingSoon(successEl) {
    var msg = successEl.querySelector('p');
    if (msg) msg.textContent = NEWSLETTER_COMING_SOON;
  }

  function initSubscribeForm() {
    const form    = document.getElementById('subscribe-form');
    const success = document.getElementById('subscribe-success');
    const input   = document.getElementById('email-input');
    const errMsg  = document.getElementById('email-error');

    if (!form || !success || !input) return;

    function isValidEmail(val) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
    }

    function showError(msg) {
      if (!errMsg) return;
      errMsg.textContent = msg;
      errMsg.classList.remove('sr-only');
      input.setAttribute('aria-invalid', 'true');
    }

    function clearError() {
      if (!errMsg) return;
      errMsg.textContent = '';
      errMsg.classList.add('sr-only');
      input.removeAttribute('aria-invalid');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearError();

      const emailVal = input.value.trim();

      if (!emailVal) {
        showError('Please enter your email address.');
        input.focus();
        return;
      }

      if (!isValidEmail(emailVal)) {
        showError('Please enter a valid email address.');
        input.focus();
        return;
      }

      // Sign-ups are not open yet: nothing is sent or stored, and the visitor
      // is told so plainly instead of being told they are subscribed.
      showComingSoon(success);
      form.setAttribute('hidden', '');
      success.removeAttribute('hidden');

      // Move focus to success message for screen readers
      success.focus();
    });

    // Clear error on input
    input.addEventListener('input', clearError);
  }

  /* ----------------------------------------------------------
     6. SMOOTH SCROLL FOR ANCHOR LINKS
  ---------------------------------------------------------- */
  function initSmoothScroll() {
    // Skip if browser handles it natively via CSS (html { scroll-behavior: smooth })
    // and user doesn't prefer reduced motion — native CSS scroll-behavior is fine.
    // We only need JS fallback for browsers that don't support CSS scroll-behavior.
    // For reduced-motion users, override to instant.

    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        const id     = link.getAttribute('href');
        if (id === '#') return;
        const target = document.querySelector(id);
        if (!target) return;

        e.preventDefault();

        const behavior = prefersReducedMotion() ? 'instant' : 'smooth';
        target.scrollIntoView({ behavior: behavior, block: 'start' });

        // Update URL without triggering a full page scroll
        try { history.pushState(null, '', id); } catch (_) {}

        // Move focus to the target section for accessibility
        if (!target.hasAttribute('tabindex')) {
          target.setAttribute('tabindex', '-1');
        }
        target.focus({ preventScroll: true });
      });
    });
  }

  /* ----------------------------------------------------------
     7 & 8. INTERSECTION OBSERVER — SCROLL REVEAL
  ---------------------------------------------------------- */
  function initScrollReveal() {
    // If reduced motion, make all cards visible immediately
    if (prefersReducedMotion()) {
      document.querySelectorAll('.reveal-card').forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    const cards = document.querySelectorAll('.reveal-card');
    if (!cards.length) return;

    // Skip if IntersectionObserver is unavailable
    if (!('IntersectionObserver' in window)) {
      cards.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            // Stop observing once visible — no need to re-animate
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold:  0.12,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    cards.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ----------------------------------------------------------
     9. FLOWTYPES CAROUSEL (2-column menu + vertical scroll)
  ---------------------------------------------------------- */
  function initFlowtypesCarousel() {
    var carousel = document.getElementById('flowtypes-carousel');
    var menu = document.querySelector('.flowtypes-menu');

    if (!carousel || !menu) return;

    var menuItems = menu.querySelectorAll('.flowtypes-menu__item');
    var cards = carousel.querySelectorAll('.flowtype-card[id]');

    if (!menuItems.length || !cards.length) return;

    // Track if we're programmatically scrolling (to avoid feedback loop)
    var isScrollingFromClick = false;
    var scrollTimeout = null;

    // -----------------------------
    // Menu click → Scroll to card
    // -----------------------------
    menuItems.forEach(function(item) {
      item.addEventListener('click', function() {
        var targetId = item.getAttribute('data-target');
        var targetCard = document.getElementById(targetId);

        if (!targetCard) return;

        // Set flag to prevent observer from updating during scroll
        isScrollingFromClick = true;

        // Update active state immediately
        menuItems.forEach(function(mi) { mi.classList.remove('active'); });
        item.classList.add('active');

        // Scroll to card
        targetCard.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });

        // Clear flag after scroll completes (estimate 500ms for smooth scroll)
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(function() {
          isScrollingFromClick = false;
        }, 600);
      });
    });

    // -----------------------------
    // Intersection Observer → Sync menu
    // -----------------------------
    var observerOptions = {
      root: carousel,
      rootMargin: '-20% 0px -60% 0px', // Trigger when card is in top portion
      threshold: 0
    };

    var observer = new IntersectionObserver(function(entries) {
      // Skip if we're in the middle of a programmatic scroll
      if (isScrollingFromClick) return;

      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          var cardId = entry.target.id;

          // Update menu active state
          menuItems.forEach(function(item) {
            item.classList.remove('active');
            if (item.getAttribute('data-target') === cardId) {
              item.classList.add('active');
            }
          });
        }
      });
    }, observerOptions);

    cards.forEach(function(card) {
      observer.observe(card);
    });
  }

  /* ----------------------------------------------------------
     10. FLOWTYPE QUIZ
  ---------------------------------------------------------- */
  function initFlowTypeQuiz() {
    // Quiz Data: 8 FlowTypes with questions mapping to each
    const flowTypes = {
      pathfinder: {
        name: 'The Pathfinder',
        icon: '🧭',
        hook: '"When you lock onto a destination, nothing stops you."',
        strengths: ['Perseverance & determination', 'Deep hyperfocus ability', 'Goal-driven momentum'],
        challenges: ['Task-switching difficulty', 'Time blindness', 'Interest-dependent motivation'],
        focus: 'Building flexibility and transition skills',
        intervention: 'Start with transition routines — 5-minute warnings before task switches, bridge activities between focus blocks, and external time anchors.',
        color: '#f59e0b'
      },
      'current-reader': {
        name: 'The Current Reader',
        icon: '🌊',
        hook: '"You sense the flow of people and situations before others notice."',
        strengths: ['Social & emotional intelligence', 'Intuitive reading of dynamics', 'Deep empathy & kindness'],
        challenges: ['Emotional overwhelm', 'Boundary porosity', 'Rejection sensitivity (RSD)'],
        focus: 'Self-regulation and boundary setting',
        intervention: 'Try the "Three Funny Things" exercise — each day, note three funny things that happened. Many people find it helps them feel more grounded.',
        color: '#14b8a6'
      },
      cartographer: {
        name: 'The Cartographer',
        icon: '🗺️',
        hook: '"You see hidden maps in everything others miss."',
        strengths: ['Pattern recognition', 'Systems thinking & judgment', 'Strategic analysis'],
        challenges: ['Analysis paralysis', 'Perfectionism loops', 'Overthinking decisions'],
        focus: 'Building hope and action despite uncertainty',
        intervention: 'Practice decision time-boxing: give yourself 15 minutes max for any decision, then move. "Done is better than perfect" as your mantra.',
        color: '#6366f1'
      },
      explorer: {
        name: 'The Explorer',
        icon: '⛰️',
        hook: '"Ideas spark faster than any trail can contain them."',
        strengths: ['Boundless creativity', 'Rapid ideation & curiosity', 'Enthusiasm & zest for life'],
        challenges: ['Scattered energy', 'Follow-through fatigue', 'Boredom sensitivity'],
        focus: 'Building perseverance and completion habits',
        intervention: 'Create an "idea parking lot" — capture all new ideas without acting. Use the "one in, one out" rule: finish one project before starting another.',
        color: '#f87171'
      },
      guardian: {
        name: 'The Guardian',
        icon: '🏕️',
        hook: '"Your moral compass points true, even when it\'s inconvenient."',
        strengths: ['Strong sense of fairness', 'Authentic honesty', 'Courage to speak up'],
        challenges: ['Justice exhaustion', 'Black-and-white thinking', 'Carrying too much moral weight'],
        focus: 'Building forgiveness and choosing battles wisely',
        intervention: 'Map your "sphere of influence" — distinguish what you can actually change from what you can only witness. Budget your justice energy.',
        color: '#fb923c'
      },
      'depth-diver': {
        name: 'The Depth Diver',
        icon: '🔍',
        hook: '"You go deeper than anyone else dares to go."',
        strengths: ['Deep expertise & love of learning', 'Appreciation of beauty & excellence', 'Sustained focus within passion areas'],
        challenges: ['Special interest intensity', 'Social disconnection', 'Difficulty with transitions'],
        focus: 'Building social connection through expertise sharing',
        intervention: 'Find opportunities to teach what you love. Sharing knowledge creates connection and validates your depth. Schedule "shallow time" to help guard against burnout.',
        color: '#a78bfa'
      },
      connector: {
        name: 'The Connector',
        icon: '🌐',
        hook: '"You see how everything links to everything else."',
        strengths: ['Big picture perspective', 'Relationship & team building', 'Bridging disparate ideas'],
        challenges: ['Identity diffusion', 'Overcommitment', 'Surface-level connections'],
        focus: 'Building authenticity and depth in relationships',
        intervention: 'Create a "core identity anchor" — 3 values that stay constant no matter the room. Monthly commitment audits: cut what doesn\'t align.',
        color: '#0ea5e9'
      },
      'rhythm-keeper': {
        name: 'The Rhythm Keeper',
        icon: '🎵',
        hook: '"Your body knows the rhythm even when your mind doesn\'t."',
        strengths: ['Self-regulation mastery', 'Routine optimization', 'Sensory awareness & prudence'],
        challenges: ['Routine rigidity', 'Change resistance', 'Sensory overload vulnerability'],
        focus: 'Building flexibility within structure',
        intervention: 'Design "protected routines + flexible margins" — keep core anchors but build in planned variability. Gradual exposure to novelty can help build resilience.',
        color: '#10b981'
      }
    };

    // Quiz questions - each maps to one or more FlowTypes
    const questions = [
      { text: 'When I\'m deeply engaged in something, hours pass without me noticing.', profiles: ['pathfinder', 'depth-diver'] },
      { text: 'I find it difficult to stop a task even when I know I should take a break.', profiles: ['pathfinder'] },
      { text: 'Switching between different types of tasks is exhausting for me.', profiles: ['pathfinder', 'rhythm-keeper'] },
      { text: 'I can sense the mood of a room almost immediately upon entering.', profiles: ['current-reader', 'connector'] },
      { text: 'I often absorb other people\'s emotions as if they were my own.', profiles: ['current-reader'] },
      { text: 'Small signs of disapproval affect me more than they probably should.', profiles: ['current-reader', 'guardian'] },
      { text: 'I naturally notice patterns and connections that others seem to miss.', profiles: ['cartographer', 'connector'] },
      { text: 'I prefer to understand a complete system before taking action within it.', profiles: ['cartographer'] },
      { text: 'I sometimes overthink decisions until the opportunity passes.', profiles: ['cartographer'] },
      { text: 'New ideas come to me faster than I can write them down.', profiles: ['explorer'] },
      { text: 'I start more projects than I finish.', profiles: ['explorer'] },
      { text: 'Routine feels suffocating to me.', profiles: ['explorer'] },
      { text: 'Unfairness bothers me more than it seems to bother others.', profiles: ['guardian'] },
      { text: 'I speak up against injustice even when it\'s uncomfortable for me.', profiles: ['guardian'] },
      { text: 'I prefer to know everything about a few topics rather than a little about many.', profiles: ['depth-diver'] },
      { text: 'I feel most alive when deeply exploring my area of interest.', profiles: ['depth-diver', 'pathfinder'] },
      { text: 'Conversations outside my main interests often feel draining.', profiles: ['depth-diver'] },
      { text: 'I see how different people and ideas could connect in useful ways.', profiles: ['connector'] },
      { text: 'Unexpected changes to my routine significantly affect my day.', profiles: ['rhythm-keeper'] },
      { text: 'I notice sensory details (sounds, lights, textures) that others seem to ignore.', profiles: ['rhythm-keeper', 'current-reader'] }
    ];

    // State
    let currentQuestion = 0;
    let answers = [];

    // DOM Elements
    const modal = document.getElementById('quiz-modal');
    const startBtn = document.getElementById('quiz-start-btn');
    const closeBtn = document.getElementById('quiz-close-btn');
    const backdrop = document.getElementById('quiz-modal-close');
    const introStep = document.getElementById('quiz-intro');
    const questionsStep = document.getElementById('quiz-questions');
    const resultsStep = document.getElementById('quiz-results');
    const beginBtn = document.getElementById('quiz-begin-btn');
    const prevBtn = document.getElementById('quiz-prev-btn');
    const nextBtn = document.getElementById('quiz-next-btn');
    const questionText = document.getElementById('quiz-question-text');
    const progressFill = document.getElementById('quiz-progress-fill');
    const progressMarker = document.getElementById('quiz-progress-marker');
    const progressLabel = document.getElementById('quiz-progress-label');
    const progressBar = document.getElementById('quiz-progress');
    const answerBtns = document.querySelectorAll('.quiz-answer');
    const retakeBtn = document.getElementById('quiz-retake-btn');
    const shareBtn = document.getElementById('quiz-share-btn');

    if (!modal || !startBtn) return;

    // Open modal
    function openModal() {
      modal.removeAttribute('hidden');
      document.body.style.overflow = 'hidden';
      setTimeout(function() {
        modal.classList.add('is-open');
      }, 10);
    }

    // Close modal
    function closeModal() {
      modal.classList.remove('is-open');
      document.body.style.overflow = '';
      setTimeout(function() {
        modal.setAttribute('hidden', '');
        resetQuiz();
      }, 300);
    }

    // Reset quiz to intro
    function resetQuiz() {
      currentQuestion = 0;
      answers = [];
      introStep.removeAttribute('hidden');
      questionsStep.setAttribute('hidden', '');
      resultsStep.setAttribute('hidden', '');
      answerBtns.forEach(function(btn) {
        btn.classList.remove('selected');
      });
    }

    // Show question
    function showQuestion(index) {
      const q = questions[index];
      questionText.textContent = q.text;
      
      // Update progress
      const progress = ((index + 1) / questions.length) * 100;
      progressFill.style.width = progress + '%';
      progressMarker.style.left = progress + '%';
      progressLabel.textContent = 'Waypoint ' + (index + 1) + ' of ' + questions.length;
      progressBar.setAttribute('aria-valuenow', index + 1);

      // Reset answer selection
      answerBtns.forEach(function(btn) {
        btn.classList.remove('selected');
        if (answers[index] !== undefined && parseInt(btn.getAttribute('data-value')) === answers[index]) {
          btn.classList.add('selected');
        }
      });

      // Update nav buttons
      prevBtn.disabled = index === 0;
      updateNextButton();
    }

    // Update next button state
    function updateNextButton() {
      if (answers[currentQuestion] !== undefined) {
        nextBtn.disabled = false;
        nextBtn.textContent = currentQuestion === questions.length - 1 ? 'See Results' : 'Next';
      } else {
        nextBtn.disabled = true;
        nextBtn.textContent = currentQuestion === questions.length - 1 ? 'See Results' : 'Next';
      }
    }

    // Calculate results
    function calculateResults() {
      const scores = {};
      Object.keys(flowTypes).forEach(function(key) {
        scores[key] = 0;
      });

      // Calculate scores for each profile
      questions.forEach(function(q, i) {
        const answer = answers[i] || 3; // Default to neutral if unanswered
        q.profiles.forEach(function(profile) {
          scores[profile] += answer;
        });
      });

      // Normalize scores (0-100 scale)
      Object.keys(scores).forEach(function(key) {
        const maxPossible = questions.filter(function(q) {
          return q.profiles.includes(key);
        }).length * 5;
        scores[key] = Math.round((scores[key] / maxPossible) * 100);
      });

      // Find primary and secondary
      const sorted = Object.entries(scores).sort(function(a, b) {
        return b[1] - a[1];
      });

      return {
        primary: sorted[0][0],
        secondary: sorted[1][0],
        primaryScore: sorted[0][1],
        secondaryScore: sorted[1][1],
        allScores: scores
      };
    }

    // Show results
    function showResults() {
      const results = calculateResults();
      const primary = flowTypes[results.primary];
      const secondary = flowTypes[results.secondary];

      // Update result display
      document.getElementById('quiz-result-icon').textContent = primary.icon;
      document.getElementById('quiz-result-icon').style.background = primary.color + '22';
      document.getElementById('quiz-result-title').textContent = primary.name;
      document.getElementById('quiz-result-hook').textContent = primary.hook;

      // Strengths
      const strengthsList = document.getElementById('quiz-result-strengths');
      strengthsList.innerHTML = '';
      primary.strengths.forEach(function(s) {
        const li = document.createElement('li');
        li.textContent = s;
        strengthsList.appendChild(li);
      });

      // Challenges
      const challengesList = document.getElementById('quiz-result-challenges');
      challengesList.innerHTML = '';
      primary.challenges.forEach(function(c) {
        const li = document.createElement('li');
        li.textContent = c;
        challengesList.appendChild(li);
      });

      // Wellbeing
      var focusEl = document.getElementById('quiz-result-focus');
      focusEl.textContent = '';
      var strong = document.createElement('strong');
      strong.textContent = 'Focus Area: ';
      focusEl.appendChild(strong);
      focusEl.appendChild(document.createTextNode(primary.focus));
      document.getElementById('quiz-result-intervention').textContent = primary.intervention;

      // Secondary
      if (results.secondaryScore >= results.primaryScore - 15) {
        document.getElementById('quiz-result-secondary').removeAttribute('hidden');
        document.getElementById('quiz-secondary-name').textContent = secondary.name + ' ' + secondary.icon;
      } else {
        document.getElementById('quiz-result-secondary').setAttribute('hidden', '');
      }

      // Show results step
      questionsStep.setAttribute('hidden', '');
      resultsStep.removeAttribute('hidden');
    }

    // Event listeners
    startBtn.addEventListener('click', openModal);
    closeBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', closeModal);

    beginBtn.addEventListener('click', function() {
      introStep.setAttribute('hidden', '');
      questionsStep.removeAttribute('hidden');
      showQuestion(0);
    });

    answerBtns.forEach(function(btn) {
      btn.addEventListener('click', function() {
        answerBtns.forEach(function(b) { b.classList.remove('selected'); });
        btn.classList.add('selected');
        answers[currentQuestion] = parseInt(btn.getAttribute('data-value'));
        updateNextButton();
      });
    });

    prevBtn.addEventListener('click', function() {
      if (currentQuestion > 0) {
        currentQuestion--;
        showQuestion(currentQuestion);
      }
    });

    nextBtn.addEventListener('click', function() {
      if (currentQuestion < questions.length - 1) {
        currentQuestion++;
        showQuestion(currentQuestion);
      } else {
        showResults();
      }
    });

    retakeBtn.addEventListener('click', function() {
      resetQuiz();
    });

    shareBtn.addEventListener('click', function() {
      const results = calculateResults();
      const primary = flowTypes[results.primary];
      const text = 'I just discovered my FlowType: ' + primary.name + ' ' + primary.icon + '! ' + primary.hook + ' Find yours at https://cjbtester1.github.io/navigated/';
      
      if (navigator.share) {
        navigator.share({
          title: 'My FlowType Result',
          text: text,
          url: window.location.href
        });
      } else {
        // Fallback: copy to clipboard
        navigator.clipboard.writeText(text).then(function() {
          shareBtn.textContent = 'Copied!';
          setTimeout(function() {
            shareBtn.textContent = 'Share Your Results';
          }, 2000);
        });
      }
    });

    // Close on escape
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && !modal.hasAttribute('hidden')) {
        closeModal();
      }
    });
  }

  /* ----------------------------------------------------------
     10. LEARN PAGE — WAITLIST FORM
  ---------------------------------------------------------- */
  function initLearnSubscribeForm() {
    var form    = document.getElementById('subscribe-form-learn');
    var success = document.getElementById('subscribe-success-learn');
    var input   = document.getElementById('email-input-learn');
    var errMsg  = document.getElementById('email-error-learn');

    if (!form || !success || !input) return;

    function isValidEmail(val) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
    }

    function showError(msg) {
      if (!errMsg) return;
      errMsg.textContent = msg;
      errMsg.classList.remove('sr-only');
      input.setAttribute('aria-invalid', 'true');
    }

    function clearError() {
      if (!errMsg) return;
      errMsg.textContent = '';
      errMsg.classList.add('sr-only');
      input.removeAttribute('aria-invalid');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearError();
      var emailVal = input.value.trim();
      if (!emailVal) { showError('Please enter your email address.'); input.focus(); return; }
      if (!isValidEmail(emailVal)) { showError('Please enter a valid email address.'); input.focus(); return; }
      showComingSoon(success);
      form.setAttribute('hidden', '');
      success.removeAttribute('hidden');
      success.focus();
    });

    input.addEventListener('input', clearError);
  }

  /* ----------------------------------------------------------
     11. LEARN PAGE FILTERS (simple grid show/hide)
  ---------------------------------------------------------- */
  function initLearnFilters() {
    var tabsContainer = document.querySelector('.filter-tabs');
    var grid          = document.getElementById('learn-grid');

    // Only runs on learn.html — guard on #learn-grid
    if (!tabsContainer || !grid) return;

    var tabs  = tabsContainer.querySelectorAll('.filter-tab');
    var cards = grid.querySelectorAll('[data-category]');

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        // Update active states + ARIA
        tabs.forEach(function (t) {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');

        var filter = tab.getAttribute('data-filter') || 'all';

        // Show / hide cards
        cards.forEach(function (card) {
          var category = card.getAttribute('data-category') || '';
          if (filter === 'all' || category === filter) {
            card.removeAttribute('hidden');
          } else {
            card.setAttribute('hidden', '');
          }
        });
      });
    });

    // Keyboard arrow navigation (matches existing initToolFilters pattern)
    tabsContainer.addEventListener('keydown', function (e) {
      var tabArray = Array.from(tabs);
      var index    = tabArray.indexOf(document.activeElement);
      if (index === -1) return;

      var next = -1;
      if (e.key === 'ArrowRight') next = (index + 1) % tabArray.length;
      if (e.key === 'ArrowLeft')  next = (index - 1 + tabArray.length) % tabArray.length;
      if (e.key === 'Home')       next = 0;
      if (e.key === 'End')        next = tabArray.length - 1;

      if (next !== -1) {
        e.preventDefault();
        tabArray[next].focus();
        tabArray[next].click();
      }
    });
  }


  /* ----------------------------------------------------------
     12. ACCESSIBILITY PANEL
   ---------------------------------------------------------- */
  function initAccessibilityPanel() {
    const panel = document.getElementById('a11y-panel');
    const backdrop = document.getElementById('a11y-panel-backdrop');
    const toggleBtn = document.getElementById('a11y-toggle-btn');
    const closeBtn = document.getElementById('a11y-panel-close');
    const resetBtn = document.getElementById('a11y-reset-btn');
    const liveRegion = document.getElementById('a11y-live-region');

    // Footer links that trigger the panel
    const footerTriggers = document.querySelectorAll('.a11y-panel-trigger');

    // Settings elements
    const textSizeSlider = document.getElementById('a11y-text-size');
    const textSizeValue = document.getElementById('a11y-text-size-value');
    const contrastRadios = document.querySelectorAll('[name="a11y-contrast"]');
    const motionToggle = document.getElementById('a11y-motion-toggle');
    const systemMotionHint = document.getElementById('a11y-system-motion-hint');

    if (!panel || !toggleBtn) return;

    const STORAGE_KEYS = {
      textSize: 'navigated-text-size',
      contrast: 'navigated-contrast',
      reducedMotion: 'navigated-reduced-motion'
    };

    // Load settings from localStorage
    function loadSettings() {
      // Text size
      const savedTextSize = localStorage.getItem(STORAGE_KEYS.textSize) || '100';
      applyTextSize(savedTextSize);

      // Contrast
      const savedContrast = localStorage.getItem(STORAGE_KEYS.contrast) || 'normal';
      applyContrast(savedContrast);

      // Reduced motion
      const savedMotion = localStorage.getItem(STORAGE_KEYS.reducedMotion);
      if (savedMotion !== null) {
        applyReducedMotion(savedMotion === 'true');
      } else {
        // Check system preference
        const systemPrefers = prefersReducedMotion();
        applyReducedMotion(systemPrefers);
        updateMotionHint(systemPrefers);
      }
    }

    // Apply text size
    function applyTextSize(size) {
      const scale = parseInt(size) / 100;
      document.documentElement.style.setProperty('--text-scale', scale);
      document.documentElement.setAttribute('data-text-size', size);
      
      if (textSizeSlider) {
        textSizeSlider.value = size;
        textSizeSlider.setAttribute('aria-valuenow', size);
        textSizeSlider.setAttribute('aria-valuetext', size + ' percent');
      }
      if (textSizeValue) {
        textSizeValue.textContent = size + '%';
      }
    }

    // Apply contrast mode
    function applyContrast(mode) {
      document.documentElement.setAttribute('data-contrast', mode);
      
      // Update radio button selection
      contrastRadios.forEach(function(radio) {
        const option = radio.closest('.a11y-radio-option');
        if (radio.value === mode) {
          radio.checked = true;
          option.classList.add('is-selected');
        } else {
          radio.checked = false;
          option.classList.remove('is-selected');
        }
      });
    }

    // Apply reduced motion
    function applyReducedMotion(enabled) {
      if (enabled) {
        document.documentElement.setAttribute('data-reduced-motion', 'true');
      } else {
        document.documentElement.removeAttribute('data-reduced-motion');
      }
      
      if (motionToggle) {
        motionToggle.setAttribute('aria-pressed', String(enabled));
      }
    }

    // Update system motion hint
    function updateMotionHint(systemEnabled) {
      if (!systemMotionHint) return;
      
      if (systemEnabled) {
        systemMotionHint.style.display = 'flex';
      } else {
        systemMotionHint.style.display = 'none';
      }
    }

    // Announce change to screen readers
    function announce(message) {
      if (!liveRegion) return;
      liveRegion.textContent = message;
      setTimeout(function() {
        liveRegion.textContent = '';
      }, 1000);
    }

    // Open panel
    function openPanel() {
      panel.classList.add('is-open');
      backdrop.classList.add('is-open');
      panel.setAttribute('aria-hidden', 'false');
      backdrop.setAttribute('aria-hidden', 'false');
      
      // Trap focus in panel
      closeBtn.focus();
      
      // Prevent body scroll
      document.body.style.overflow = 'hidden';
    }

    // Close panel
    function closePanel() {
      panel.classList.remove('is-open');
      backdrop.classList.remove('is-open');
      panel.setAttribute('aria-hidden', 'true');
      backdrop.setAttribute('aria-hidden', 'true');
      
      // Restore body scroll
      document.body.style.overflow = '';
      
      // Return focus to trigger button
      if (toggleBtn) {
        toggleBtn.focus();
      }
    }

    // Event listeners
    toggleBtn.addEventListener('click', openPanel);
    closeBtn.addEventListener('click', closePanel);
    backdrop.addEventListener('click', closePanel);

    // Footer triggers
    footerTriggers.forEach(function(trigger) {
      trigger.addEventListener('click', function(e) {
        e.preventDefault();
        openPanel();
      });
    });

    // Text size slider
    if (textSizeSlider) {
      textSizeSlider.addEventListener('input', function() {
        const size = this.value;
        applyTextSize(size);
        localStorage.setItem(STORAGE_KEYS.textSize, size);
        announce('Text size set to ' + size + ' percent');
      });
    }

    // Contrast radio buttons
    contrastRadios.forEach(function(radio) {
      radio.addEventListener('change', function() {
        const mode = this.value;
        applyContrast(mode);
        localStorage.setItem(STORAGE_KEYS.contrast, mode);
        
        const labels = {
          'normal': 'Normal contrast',
          'high': 'Higher contrast',
          'inverted': 'Inverted colors'
        };
        announce(labels[mode] + ' enabled');
      });

      // Handle label clicks for visual feedback
      const option = radio.closest('.a11y-radio-option');
      if (option) {
        option.addEventListener('click', function() {
          radio.click();
        });
      }
    });

    // Reduced motion toggle
    if (motionToggle) {
      motionToggle.addEventListener('click', function() {
        const currentState = this.getAttribute('aria-pressed') === 'true';
        const newState = !currentState;
        
        applyReducedMotion(newState);
        localStorage.setItem(STORAGE_KEYS.reducedMotion, String(newState));
        announce(newState ? 'Reduced motion enabled' : 'Reduced motion disabled');
      });
    }

    // Reset button
    if (resetBtn) {
      resetBtn.addEventListener('click', function() {
        applyTextSize('100');
        applyContrast('normal');
        applyReducedMotion(prefersReducedMotion());
        
        localStorage.removeItem(STORAGE_KEYS.textSize);
        localStorage.removeItem(STORAGE_KEYS.contrast);
        localStorage.removeItem(STORAGE_KEYS.reducedMotion);
        
        announce('Accessibility settings reset to defaults');
      });
    }

    // Close on Escape
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && panel.classList.contains('is-open')) {
        closePanel();
      }
    });

    // Trap focus in panel when open
    panel.addEventListener('keydown', function(e) {
      if (e.key === 'Tab') {
        const focusableElements = panel.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey && document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        } else if (!e.shiftKey && document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    });

    // Load settings on init
    loadSettings();
  }
  /* ----------------------------------------------------------
     INIT — Run everything after DOM is ready
  ---------------------------------------------------------- */
  function init() {
    initTheme();
    initStickyHeader();
    initMobileMenu();
    initToolFilters();
    initSubscribeForm();
    initSmoothScroll();
    initScrollReveal();
    initFlowtypesCarousel();
    initFlowTypeQuiz();
    initLearnSubscribeForm();
    initLearnFilters();
    initAccessibilityPanel();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    // DOM already parsed (script at bottom of body)
    init();
  }

})();
