const profileForm = document.getElementById('profileForm');
const nameInput = document.getElementById('nameInput');
const emailInput = document.getElementById('emailInput');
const displayName = document.getElementById('displayName');
const displayEmail = document.getElementById('displayEmail');
const saveMessage = document.getElementById('saveMessage');
const statCount = document.getElementById('statCount');
const statJoined = document.getElementById('statJoined');

const STORAGE_KEY = 'florascan_profile';

// Load saved profile (if any) from localStorage
function loadProfile() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    const profile = JSON.parse(saved);
    nameInput.value = profile.name || '';
    emailInput.value = profile.email || '';
    displayName.textContent = profile.name || 'Plant Enthusiast';
    displayEmail.textContent = profile.email || 'No email set';
    if (profile.joined) {
      statJoined.textContent = profile.joined;
    }
  } else {
    // First visit: record today's date as join date
    const today = new Date().toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
    statJoined.textContent = today;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ name: '', email: '', joined: today }));
  }
}

// Save profile to localStorage
profileForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const profile = {
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    joined: statJoined.textContent
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));

  displayName.textContent = profile.name || 'Plant Enthusiast';
  displayEmail.textContent = profile.email || 'No email set';

  saveMessage.textContent = '✅ Profile saved!';
  setTimeout(() => (saveMessage.textContent = ''), 2500);
});

// Try to fetch identification count from the backend for the stats box
async function loadStats() {
  try {
    const response = await fetch('/api/plants');
    const plants = await response.json();
    statCount.textContent = Array.isArray(plants) ? plants.length : '—';
  } catch (error) {
    statCount.textContent = '—';
  }
}

loadProfile();
loadStats();
