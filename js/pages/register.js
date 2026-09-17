import { navigate } from '../app.js';
import { createParticipant } from '../utils/firebaseHelpers.js';

export function render() {
  return `
    <div class="page-wrapper page-transition-in">
      <div class="page-bg"></div>
      <div class="container">
        
        <header class="page-header">
          <h1 class="page-title">Join the Challenge</h1>
          <p class="page-subtitle">Register to begin your 30-minute build session.</p>
        </header>

        <div class="register-container card">
          <form id="register-form">
            <div class="floating-label-group">
              <input type="text" id="reg-name" required placeholder=" " />
              <label for="reg-name">Full Name *</label>
            </div>
            
            <div class="floating-label-group">
              <input type="text" id="reg-roll" required placeholder=" " />
              <label for="reg-roll">College / Roll Number *</label>
            </div>

            <div class="floating-label-group">
              <input type="email" id="reg-email" placeholder=" " />
              <label for="reg-email">Email Address (Optional)</label>
            </div>

            <button type="submit" class="btn btn-primary btn-lg" style="width: 100%; margin-top: 16px;" id="submit-btn">
              Continue to Templates
            </button>
            <div style="text-align: center; margin-top: 24px;">
              <button type="button" class="btn btn-ghost btn-sm" id="back-btn">← Back to Home</button>
            </div>
          </form>
        </div>

      </div>
    </div>
  `;
}

export function init() {
  const form = document.getElementById('register-form');
  const backBtn = document.getElementById('back-btn');
  const submitBtn = document.getElementById('submit-btn');

  const handleBack = () => navigate('');
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-name').value.trim();
    const roll = document.getElementById('reg-roll').value.trim();
    const email = document.getElementById('reg-email').value.trim();

    if (!name || !roll) {
      alert('Please fill in required fields.');
      return;
    }

    try {
      submitBtn.disabled = true;
      submitBtn.innerHTML = 'Registering...';
      
      const participant = await createParticipant(name, roll, email);
      const participantId = typeof participant === 'object' ? participant.id : participant;
      
      localStorage.setItem('buildrush-participant', participantId);
      localStorage.setItem('buildrush-participant-name', name);
      
      navigate('#templates');
    } catch (err) {
      console.error(err);
      alert('Error registering. Please try again.');
      submitBtn.disabled = false;
      submitBtn.innerHTML = 'Continue to Templates';
    }
  };

  if (backBtn) backBtn.addEventListener('click', handleBack);
  if (form) form.addEventListener('submit', handleSubmit);

  return () => {
    if (backBtn) backBtn.removeEventListener('click', handleBack);
    if (form) form.removeEventListener('submit', handleSubmit);
  };
}
