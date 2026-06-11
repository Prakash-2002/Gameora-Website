document.addEventListener('DOMContentLoaded', () => {
  
  // ==========================================
  // 1. Header Scroll Shrink/Darken Effect
  // ==========================================
  const header = document.getElementById('main-header');
  
  const handleScroll = () => {
    if (!header) return;
    // Only apply scroll background transition on homepage
    // Legal pages have headers set as permanently scrolled/dark
    const isHomePage = window.location.pathname.endsWith('index.html') || 
                       window.location.pathname.endsWith('/') || 
                       !window.location.pathname.includes('.html');
                       
    if (isHomePage) {
      if (window.scrollY > 50) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }
  };

  // Run immediately in case user loads page scrolled down
  handleScroll();
  window.addEventListener('scroll', handleScroll);


  // ==========================================
  // 2. Mobile Menu Navigation Toggle
  // ==========================================
  const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  
  if (mobileMenuToggle && navMenu) {
    mobileMenuToggle.addEventListener('click', () => {
      mobileMenuToggle.classList.toggle('open');
      navMenu.classList.toggle('open');
    });

    // Close menu when a link is clicked
    navMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenuToggle.classList.remove('open');
        navMenu.classList.remove('open');
      });
    });
  }


  // ==========================================
  // 3. Scroll Reveal Animations (Fade in)
  // ==========================================
  const revealElements = document.querySelectorAll('.reveal');
  
  if ('IntersectionObserver' in window && revealElements.length > 0) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          // Unobserve after showing so it doesn't trigger repeatedly
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    // Fallback if IntersectionObserver is not supported
    revealElements.forEach(el => el.classList.add('active'));
  }


  // ==========================================
  // 4. Scroll-Spy for Legal Pages Table of Contents
  // ==========================================
  const legalSections = document.querySelectorAll('.legal-section');
  const legalSidebarItems = document.querySelectorAll('#legal-sidebar-menu .legal-nav-item');

  if (legalSections.length > 0 && legalSidebarItems.length > 0) {
    
    // Highlight sidebar items as user scrolls
    const spyOptions = {
      root: null,
      rootMargin: '-120px 0px -60% 0px', // Matches header offset and highlights active section
      threshold: 0
    };

    const spyObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const activeId = entry.target.getAttribute('id');
          
          legalSidebarItems.forEach(item => {
            const link = item.querySelector('a');
            if (link && link.getAttribute('href') === `#${activeId}`) {
              item.classList.add('active');
            } else {
              item.classList.remove('active');
            }
          });
        }
      });
    }, spyOptions);

    legalSections.forEach(section => spyObserver.observe(section));

    // Smooth scroll offset adjustments for sidebar links
    legalSidebarItems.forEach(item => {
      const link = item.querySelector('a');
      if (link) {
        link.addEventListener('click', (e) => {
          e.preventDefault();
          const targetId = link.getAttribute('href');
          const targetSection = document.querySelector(targetId);
          
          if (targetSection) {
            // Find target element top coordinate relative to document
            const yOffset = -100; // Header height safety margin
            const y = targetSection.getBoundingClientRect().top + window.pageYOffset + yOffset;
            
            window.scrollTo({ top: y, behavior: 'smooth' });
            
            // Push state to URL without jumping
            history.pushState(null, null, targetId);
          }
        });
      }
    });
  }

  // ==========================================
  // 5. Interactive 3D Card Tilt Hover Effect
  // ==========================================
  const tiltCards = document.querySelectorAll('.tilt-3d');

  if (tiltCards.length > 0) {
    tiltCards.forEach(card => {
      // Create glare effect element dynamically if not present
      let glare = card.querySelector('.glare-effect');
      if (!glare) {
        glare = document.createElement('div');
        glare.className = 'glare-effect';
        card.appendChild(glare);
      }
      
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left; // x position within element
        const y = e.clientY - rect.top;  // y position within element
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        // Calculate rotation based on cursor distance from center (max 15 degrees)
        const rotateX = ((centerY - y) / centerY) * 15; 
        const rotateY = ((x - centerX) / centerX) * 15;
        
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.03, 1.03, 1.03)`;
        
        // Update glare position
        const glareX = (x / rect.width) * 100;
        const glareY = (y / rect.height) * 100;
        glare.style.background = `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255, 255, 255, 0.15) 0%, transparent 60%)`;
      });
      
      card.addEventListener('mouseleave', () => {
        // Reset rotation on mouse leave with a smooth transition
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
        glare.style.background = 'transparent';
      });
    });
  }

  // ==========================================
  // 7. Interactive Canvas Plexus Background
  // ==========================================
  const canvas = document.getElementById('plexus-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    let width = canvas.offsetWidth;
    let height = canvas.offsetHeight;
    
    const resize = () => {
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);
    
    let mouse = { x: null, y: null, radius: 120 };
    document.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });
    
    document.addEventListener('mouseleave', () => {
      mouse.x = null;
      mouse.y = null;
    });
    
    class Particle {
      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.4;
        this.vy = (Math.random() - 0.5) * 0.4;
        this.radius = Math.random() * 2 + 1;
        this.color = Math.random() > 0.5 ? 'rgba(139, 92, 246, 0.45)' : 'rgba(6, 182, 212, 0.45)';
      }
      
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 4;
        ctx.shadowColor = this.color;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      
      update() {
        this.x += this.vx;
        this.y += this.vy;
        
        if (this.x < 0 || this.x > width) this.vx = -this.vx;
        if (this.y < 0 || this.y > height) this.vy = -this.vy;
        
        if (mouse.x && mouse.y) {
          let dx = this.x - mouse.x;
          let dy = this.y - mouse.y;
          let dist = Math.sqrt(dx*dx + dy*dy);
          if (dist < mouse.radius) {
            const force = (mouse.radius - dist) / mouse.radius;
            const angle = Math.atan2(dy, dx);
            this.x += Math.cos(angle) * force * 1.5;
            this.y += Math.sin(angle) * force * 1.5;
          }
        }
      }
    }
    
    const initParticles = () => {
      particles = [];
      const num = Math.min(60, Math.floor((width * height) / 9000));
      for(let i = 0; i < num; i++) {
        particles.push(new Particle());
      }
    };
    initParticles();
    window.addEventListener('resize', initParticles);
    
    const drawLines = () => {
      for(let i = 0; i < particles.length; i++) {
        for(let j = i + 1; j < particles.length; j++) {
          let dx = particles[i].x - particles[j].x;
          let dy = particles[i].y - particles[j].y;
          let dist = Math.sqrt(dx*dx + dy*dy);
          
          if (dist < 100) {
            const alpha = (100 - dist) / 100 * 0.15;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(139, 92, 246, ${alpha})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }
    };
    
    const loop = () => {
      ctx.clearRect(0, 0, width, height);
      particles.forEach(p => {
        p.update();
        p.draw();
      });
      drawLines();
      requestAnimationFrame(loop);
    };
    loop();
  }

  // ==========================================
  // 8. 3D Card Game 28 Deal Simulation
  // ==========================================
  const mockupMatchBtn = document.getElementById('mockup-match-btn');
  const dealSimOverlay = document.getElementById('deal-sim-overlay');
  const closeDealBtn = document.getElementById('close-deal-btn');
  const dealStatusText = document.getElementById('deal-status-text');
  const bidBtns = document.querySelectorAll('.bid-btn');
  
  if (mockupMatchBtn && dealSimOverlay && closeDealBtn) {
    mockupMatchBtn.addEventListener('click', () => {
      dealSimOverlay.classList.add('active');
      playDigitalBeep(880); // Play high start tone
    });
    
    closeDealBtn.addEventListener('click', () => {
      dealSimOverlay.classList.remove('active');
      dealStatusText.textContent = "Your Turn to Bid...";
      dealStatusText.style.color = "var(--accent-cyan)";
      playDigitalBeep(440); // Play lower dismiss tone
    });
    
    bidBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const bid = btn.getAttribute('data-bid');
        if (bid === 'pass') {
          dealStatusText.textContent = "You Passed! Opponent bids 16.";
          dealStatusText.style.color = "var(--accent-pink)";
          playDigitalBeep(330);
        } else {
          dealStatusText.textContent = `You bid ${bid}! Gameora setting Trump Suit...`;
          dealStatusText.style.color = "#10b981"; // Success green
          playDigitalBeep(660);
        }
      });
    });
  }
  
  // Lightweight Audio Synthesis for click feedback
  const playDigitalBeep = (freq) => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gainNode.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.15);
    } catch (e) {
      // AudioContext blocker
    }
  };

});
