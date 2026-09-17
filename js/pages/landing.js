import { navigate } from '../app.js';

export function render() {
  // Generate some random particles for the background
  let particlesHtml = '';
  for (let i = 0; i < 20; i++) {
    const size = Math.random() * 8 + 4;
    const left = Math.random() * 100;
    const duration = Math.random() * 10 + 10;
    const delay = Math.random() * 5;
    particlesHtml += `<div class="particle" style="width:${size}px; height:${size}px; left:${left}%; animation-duration:${duration}s; animation-delay:${delay}s;"></div>`;
  }

  return `
    <div class="landing-page page-transition-in">
      <div class="hero-bg"></div>
      <div class="particles">${particlesHtml}</div>
      
      <div class="landing-content">
        <h1 class="brand-title">BUILDRUSH</h1>
        <p class="brand-subtitle">Build. Customize. Compete.</p>
        
        <div class="stats-bar">
          <div class="stat-item">⏱ 30 Minutes</div>
          <div class="stat-item">🎨 4 Templates</div>
          <div class="stat-item">✨ 5 Themes</div>
          <div class="stat-item">🏆 100 Points</div>
        </div>

        <div class="challenge-brief card">
          <h2>TECHNOVA 2026 Challenge</h2>
          <p>Welcome to the ultimate rapid web building competition. Your challenge is to craft a stunning webpage using our visual builder within strict time limits. Creativity, speed, and design aesthetics are key to victory.</p>
          
          <div class="rules-grid">
            <div class="rule-card">
              <span class="rule-icon">⏳</span>
              <div>
                <strong>30 Min Timer</strong>
                <div class="text-muted" style="font-size:0.8rem">Clock starts on selection</div>
              </div>
            </div>
            <div class="rule-card">
              <span class="rule-icon">🛠</span>
              <div>
                <strong>Use Builder</strong>
                <div class="text-muted" style="font-size:0.8rem">No external code needed</div>
              </div>
            </div>
            <div class="rule-card">
              <span class="rule-icon">⚖️</span>
              <div>
                <strong>Submit to Judges</strong>
                <div class="text-muted" style="font-size:0.8rem">Live scoring system</div>
              </div>
            </div>
          </div>
        </div>

        <div class="cta-group">
          <button id="start-btn" class="btn btn-primary btn-lg">Start Challenge</button>
        </div>
      </div>
    </div>
  `;
}

export function init() {
  const startBtn = document.getElementById('start-btn');
  
  const handleStart = () => navigate('#register');

  if (startBtn) startBtn.addEventListener('click', handleStart);
  
  return () => {
    if (startBtn) startBtn.removeEventListener('click', handleStart);
  };
}
