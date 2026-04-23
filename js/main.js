// ===== PARTICLE CANVAS SYSTEM =====
class ParticleCanvas {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.mouse = { x: null, y: null, radius: 150 };
    this.isActive = true;
    
    this.init();
    this.bindEvents();
    this.animate();
  }
  
  init() {
    this.resize();
    this.createParticles();
  }
  
  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }
  
  createParticles() {
    const particleCount = Math.min(window.innerWidth / 10, 100);
    this.particles = [];
    
    for (let i = 0; i < particleCount; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        size: Math.random() * 3 + 1,
        speedX: (Math.random() - 0.5) * 0.5,
        speedY: (Math.random() - 0.5) * 0.5,
        opacity: Math.random() * 0.5 + 0.2,
        color: Math.random() > 0.5 ? '251, 191, 36' : '16, 185, 129'
      });
    }
  }
  
  bindEvents() {
    window.addEventListener('resize', () => {
      this.resize();
      this.createParticles();
    });
    
    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.x;
      this.mouse.y = e.y;
    });
    
    window.addEventListener('mouseleave', () => {
      this.mouse.x = null;
      this.mouse.y = null;
    });
    
    // Pause when tab hidden
    document.addEventListener('visibilitychange', () => {
      this.isActive = !document.hidden;
      if (this.isActive) this.animate();
    });
  }
  
  drawParticles() {
    this.particles.forEach((p, index) => {
      // Mouse repulsion
      if (this.mouse.x !== null) {
        const dx = this.mouse.x - p.x;
        const dy = this.mouse.y - p.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < this.mouse.radius) {
          const force = (this.mouse.radius - distance) / this.mouse.radius;
          p.x -= dx * force * 0.02;
          p.y -= dy * force * 0.02;
        }
      }
      
      // Move
      p.x += p.speedX;
      p.y += p.speedY;
      
      // Wrap around
      if (p.x < 0) p.x = this.canvas.width;
      if (p.x > this.canvas.width) p.x = 0;
      if (p.y < 0) p.y = this.canvas.height;
      if (p.y > this.canvas.height) p.y = 0;
      
      // Draw
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(${p.color}, ${p.opacity})`;
      this.ctx.fill();
      
      // Connect nearby particles
      for (let j = index + 1; j < this.particles.length; j++) {
        const p2 = this.particles[j];
        const dx = p.x - p2.x;
        const dy = p.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < 100) {
          this.ctx.beginPath();
          this.ctx.moveTo(p.x, p.y);
          this.ctx.lineTo(p2.x, p2.y);
          this.ctx.strokeStyle = `rgba(${p.color}, ${0.15 * (1 - dist / 100)})`;
          this.ctx.lineWidth = 0.5;
          this.ctx.stroke();
        }
      }
    });
  }
  
  animate() {
    if (!this.isActive) return;
    
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.drawParticles();
    requestAnimationFrame(() => this.animate());
  }
}

// ===== TEXT SCRAMBLE EFFECT =====
class TextScramble {
  constructor(el) {
    this.el = el;
    this.chars = '!<>-_\\/[]{}—=+*^?#________';
    this.originalText = el.textContent;
    this.frame = 0;
    this.queue = [];
    this.isAnimating = false;
  }
  
  scramble() {
    if (this.isAnimating) return;
    this.isAnimating = true;
    
    const text = this.originalText;
    const length = text.length;
    let output = '';
    let counter = 0;
    
    const animate = () => {
      if (counter > length + 20) {
        this.el.textContent = text;
        this.isAnimating = false;
        return;
      }
      
      output = '';
      for (let i = 0; i < length; i++) {
        if (i < counter - 10) {
          output += text[i];
        } else if (i < counter) {
          output += Math.random() > 0.5 ? text[i] : this.randomChar();
        } else {
          output += this.randomChar();
        }
      }
      
      this.el.textContent = output;
      counter += 0.5;
      requestAnimationFrame(animate);
    };
    
    animate();
  }
  
  randomChar() {
    return this.chars[Math.floor(Math.random() * this.chars.length)];
  }
}

// ===== 3D TILT CARDS =====
class TiltCard {
  constructor(element) {
    this.el = element;
    this.maxTilt = 15;
    this.perspective = 1000;
    
    this.bindEvents();
  }
  
  bindEvents() {
    this.el.addEventListener('mousemove', (e) => this.handleMove(e));
    this.el.addEventListener('mouseleave', () => this.handleLeave());
    this.el.addEventListener('mouseenter', () => this.handleEnter());
  }
  
  handleMove(e) {
    const rect = this.el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateX = ((y - centerY) / centerY) * -this.maxTilt;
    const rotateY = ((x - centerX) / centerX) * this.maxTilt;
    
    this.el.style.transform = `perspective(${this.perspective}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    this.el.style.transition = 'transform 0.1s ease-out';
  }
  
  handleLeave() {
    this.el.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
    this.el.style.transition = 'transform 0.5s ease-out';
  }
  
  handleEnter() {
    this.el.style.transition = 'transform 0.1s ease-out';
  }
}

// ===== MOUSE PARALLAX =====
class MouseParallax {
  constructor(element, intensity = 0.05) {
    this.el = element;
    this.intensity = intensity;
    this.x = 0;
    this.y = 0;
    this.targetX = 0;
    this.targetY = 0;
    
    this.bindEvents();
    this.animate();
  }
  
  bindEvents() {
    window.addEventListener('mousemove', (e) => {
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      this.targetX = (e.clientX - centerX) * this.intensity;
      this.targetY = (e.clientY - centerY) * this.intensity;
    });
  }
  
  animate() {
    this.x += (this.targetX - this.x) * 0.1;
    this.y += (this.targetY - this.y) * 0.1;
    
    this.el.style.transform = `translate(${this.x}px, ${this.y}px)`;
    requestAnimationFrame(() => this.animate());
  }
}

// ===== SCROLL REVEAL =====
class ScrollReveal {
  constructor() {
    this.elements = document.querySelectorAll('.reveal');
    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
    
    this.init();
  }
  
  init() {
    this.elements.forEach(el => this.observer.observe(el));
  }
}

// ===== ANIMATED COUNTER =====
class AnimatedCounter {
  constructor(el) {
    this.el = el;
    this.target = parseInt(el.dataset.target);
    this.duration = 2000;
    this.startTime = null;
    
    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this.animate();
          this.observer.unobserve(el);
        }
      });
    }, { threshold: 0.5 });
    
    this.observer.observe(el);
  }
  
  animate() {
    const start = () => {
      if (!this.startTime) this.startTime = performance.now();
      const elapsed = performance.now() - this.startTime;
      const progress = Math.min(elapsed / this.duration, 1);
      
      // Easing function (easeOutExpo)
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(easeOut * this.target);
      
      this.el.textContent = current;
      
      if (progress < 1) {
        requestAnimationFrame(start);
      } else {
        this.el.textContent = this.target;
      }
    };
    
    requestAnimationFrame(start);
  }
}

// ===== NAVBAR SCROLL EFFECT =====
class NavbarScroll {
  constructor() {
    this.navbar = document.getElementById('navbar');
    this.lastScroll = 0;
    
    window.addEventListener('scroll', () => this.handleScroll());
  }
  
  handleScroll() {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 50) {
      this.navbar.classList.add('scrolled');
    } else {
      this.navbar.classList.remove('scrolled');
    }
    
    this.lastScroll = currentScroll;
  }
}

// ===== MOBILE NAV TOGGLE =====
class MobileNav {
  constructor() {
    this.toggle = document.getElementById('nav-toggle');
    this.menu = document.getElementById('nav-menu');
    
    if (this.toggle && this.menu) {
      this.toggle.addEventListener('click', () => this.toggleMenu());
      
      // Close on link click
      this.menu.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => this.closeMenu());
      });
    }
  }
  
  toggleMenu() {
    this.menu.classList.toggle('active');
    this.toggle.classList.toggle('active');
  }
  
  closeMenu() {
    this.menu.classList.remove('active');
    this.toggle.classList.remove('active');
  }
}

// ===== CONTACT FORM =====
class ContactForm {
  constructor() {
    this.form = document.getElementById('contact-form');
    if (this.form) {
      this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    }
  }
  
  handleSubmit(e) {
    e.preventDefault();
    
    const btn = this.form.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;
    
    btn.innerHTML = '<span class="btn-text"><i class="fas fa-spinner fa-spin"></i> Sending...</span>';
    btn.disabled = true;
    
    // Simulate send
    setTimeout(() => {
      btn.innerHTML = '<span class="btn-text"><i class="fas fa-check"></i> Message Sent!</span>';
      btn.style.background = '#10b981';
      
      setTimeout(() => {
        btn.innerHTML = originalText;
        btn.disabled = false;
        btn.style.background = '';
        this.form.reset();
      }, 2000);
    }, 1500);
  }
}

// ===== SCROLL PARALLAX FOR HERO IMAGE =====
class ScrollParallax {
  constructor() {
    this.heroImage = document.getElementById('hero-image');
    this.heroVisual = document.getElementById('hero-visual');
    
    if (this.heroImage) {
      window.addEventListener('scroll', () => this.handleScroll());
    }
  }
  
  handleScroll() {
    const scrolled = window.pageYOffset;
    const rate = scrolled * 0.15;
    
    if (this.heroVisual) {
      this.heroVisual.style.transform = `translateY(${rate}px)`;
    }
  }
}

// ===== SHIMMER EFFECT ON IMAGES =====
class ImageShimmer {
  constructor() {
    document.querySelectorAll('.poster-image, .service-image').forEach(img => {
      const shimmer = document.createElement('div');
      shimmer.className = 'image-shimmer-overlay';
      shimmer.style.cssText = `
        position: absolute;
        inset: 0;
        background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
        transform: translateX(-100%);
        transition: transform 0.6s ease;
        pointer-events: none;
      `;
      
      img.parentElement.style.position = 'relative';
      img.parentElement.style.overflow = 'hidden';
      img.parentElement.appendChild(shimmer);
      
      img.parentElement.addEventListener('mouseenter', () => {
        shimmer.style.transform = 'translateX(100%)';
      });
      
      img.parentElement.addEventListener('mouseleave', () => {
        shimmer.style.transform = 'translateX(-100%)';
      });
    });
  }
}

// ===== SMOOTH SCROLL FOR ANCHOR LINKS =====
class SmoothScroll {
  constructor() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.querySelector(anchor.getAttribute('href'));
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }
}

// ===== INITIALIZE EVERYTHING =====
document.addEventListener('DOMContentLoaded', () => {
  // Core systems
  new ParticleCanvas('particle-canvas');
  new NavbarScroll();
  new MobileNav();
  new SmoothScroll();
  new ContactForm();
  new ScrollParallax();
  new ImageShimmer();
  
  // Scroll reveal
  const revealElements = document.querySelectorAll(
    '.service-card, .poster-card, .app-card, .trust-card, .contact-card, .section-header'
  );
  revealElements.forEach((el, i) => {
    el.classList.add('reveal');
    el.classList.add(`reveal-delay-${(i % 4) + 1}`);
  });
  new ScrollReveal();
  
  // 3D Tilt cards
  document.querySelectorAll('.tilt-card').forEach(card => {
    new TiltCard(card);
  });
  
  // Text scramble on hero headline
  const headline = document.getElementById('hero-headline');
  if (headline) {
    const scrambler = new TextScramble(headline);
    
    // Trigger after a delay
    setTimeout(() => {
      scrambler.scramble();
    }, 800);
    
    // Re-trigger on hover
    headline.addEventListener('mouseenter', () => {
      scrambler.scramble();
    });
  }
  
  // Mouse parallax on hero visual
  const heroVisual = document.getElementById('hero-visual');
  if (heroVisual) {
    new MouseParallax(heroVisual, 0.03);
  }
  
  // Animated counters
  document.querySelectorAll('.trust-counter').forEach(counter => {
    new AnimatedCounter(counter);
  });
  
  // Add light sweep effect to images on scroll
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('light-swept');
      }
    });
  }, { threshold: 0.3 });
  
  document.querySelectorAll('.service-image, .poster-image, .portal-image').forEach(img => {
    observer.observe(img);
  });
});
