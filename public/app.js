const plantForm = document.getElementById('plantForm');
const imageInput = document.getElementById('imageInput');
const dropZone = document.getElementById('dropZone');
const dropZoneText = document.getElementById('dropZoneText');
const imagePreview = document.getElementById('imagePreview');
const statusMessage = document.getElementById('statusMessage');
const plantGrid = document.getElementById('plantGrid');

// Drag & Drop / Upload Trigger
dropZone.addEventListener('click', () => imageInput.click());

imageInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (event) => {
      imagePreview.src = event.target.result;
      imagePreview.classList.remove('hidden');
      dropZoneText.classList.add('hidden');
    };
    reader.readAsDataURL(file);
  }
});

// Submit Form
plantForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const file = imageInput.files[0];
  if (!file) return alert('Please select an image first.');

  const formData = new FormData();
  formData.append('image', file);
  formData.append('notes', document.getElementById('notesInput').value);

  statusMessage.textContent = '⏳ Analyzing image...';
  statusMessage.style.color = '#2e7d32';

  try {
    const response = await fetch('/api/identify', {
      method: 'POST',
      body: formData
    });

    const data = await response.json();

    if (response.ok) {
      statusMessage.textContent = `✅ Match Found: ${data.plant.commonName} (${data.plant.confidence}%)`;
      resetForm();
      fetchPlantHistory();
    } else {
      statusMessage.textContent = `❌ ${data.error}`;
      statusMessage.style.color = '#d32f2f';
    }
  } catch (error) {
    console.error(error);
    statusMessage.textContent = '❌ An error occurred while processing.';
    statusMessage.style.color = '#d32f2f';
  }
});

// Fetch History
async function fetchPlantHistory() {
  try {
    const response = await fetch('/api/plants');
    const plants = await response.json();

    plantGrid.innerHTML = '';

    if (plants.length === 0) {
      plantGrid.innerHTML = '<p>No saved plants yet.</p>';
      return;
    }

    plants.forEach(plant => {
      const card = document.createElement('div');
      card.className = 'plant-card';
      card.innerHTML = `
        <img src="${plant.imageUrl}" alt="${plant.commonName}">
        <div class="plant-card-body">
          <h3>${plant.commonName}</h3>
          <div class="scientific">${plant.scientificName}</div>
          <p><strong>Confidence:</strong> ${plant.confidence}%</p>
          ${plant.notes ? `<p><small><strong>Note:</strong> ${plant.notes}</small></p>` : ''}
          <button class="delete-btn" onclick="deletePlant('${plant.id}')">Delete</button>
        </div>
      `;
      plantGrid.appendChild(card);
    });
  } catch (error) {
    console.error('Error fetching history:', error);
  }
}

// Delete Record
async function deletePlant(id) {
  if (!confirm('Are you sure you want to delete this record?')) return;

  try {
    const res = await fetch(`/api/plants/${id}`, { method: 'DELETE' });
    if (res.ok) {
      fetchPlantHistory();
    }
  } catch (error) {
    console.error('Delete error:', error);
  }
}

function resetForm() {
  plantForm.reset();
  imagePreview.classList.add('hidden');
  dropZoneText.classList.remove('hidden');
}

// Initial fetch on page load
fetchPlantHistory();