import { navigate } from '../app.js';

export function render() {
  const name = localStorage.getItem('buildrush-participant-name') || 'Builder';
  const time = new Date().toLocaleTimeString();

  // Generate confetti elements
  let confettiHtml = '';
  for(let i=0; i<30; i++) {
    const left = Math.random() * 100;
    const animDur = Math.random() * 3 + 2;
    const delay = Math.random() * 2;
    const colors = ['#4f8fff', '#7c5cff', '#2ecc71', '#ff4a4a', '#ffd700'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    confettiHtml += `<div class="confetti" style="left: ${left}%; animation-duration: ${animDur}s; animation-delay: ${delay}s; background-color: ${color}; top: -20px;"></div>`;
  }

  return `
    <div class="page-wrapper page-transition-in" style="overflow: hidden;">
      <div class="page-bg"></div>
      ${confettiHtml}
      
      <div class="container">
        <div class="success-container card">
          <div class="checkmark-circle">
            <div class="checkmark"></div>
          </div>
          
          <h1 class="page-title" style="font-size: 2rem; margin-bottom: 16px;">Website Submitted Successfully!</h1>
          
          <div style="margin: 24px 0; padding: 16px; background: rgba(0,0,0,0.2); border-radius: 8px;">
            <p style="font-size: 1.1rem; margin-bottom: 8px;"><strong>Participant:</strong> ${name}</p>
            <p class="text-muted"><strong>Time:</strong> ${time}</p>
          </div>
          
          <p class="text-secondary" style="margin-bottom: 32px;">Your website is now locked and ready for judging.</p>
          
          <button id="home-btn" class="btn btn-secondary">Back to Home</button>
        </div>
      </div>
    </div>
  `;
}

export function init() {
  const homeBtn = document.getElementById('home-btn');
  
  const handleHome = () => {
    // Clear local storage for a fresh start if needed, or just navigate
    localStorage.removeItem('buildrush-participant');
    localStorage.removeItem('buildrush-participant-name');
    localStorage.removeItem('buildrush-selected-template');
    navigate('');
  };

  if (homeBtn) homeBtn.addEventListener('click', handleHome);

  return () => {
    if (homeBtn) homeBtn.removeEventListener('click', handleHome);
  };
}
