import './style.css';
import '@google/model-viewer';

const API_KEY = import.meta.env.VITE_API_KEY;
const API_URL = import.meta.env.VITE_API_URL;

document.querySelector('#app').innerHTML = `
  <header class="app-header">
    <div class="logo">
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="gradTop" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#a78bfa" stop-opacity="0.9" />
            <stop offset="100%" stop-color="#818cf8" stop-opacity="0.9" />
          </linearGradient>
          <linearGradient id="gradLeft" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#818cf8" stop-opacity="0.7" />
            <stop offset="100%" stop-color="#4f46e5" stop-opacity="0.8" />
          </linearGradient>
          <linearGradient id="gradRight" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#c084fc" stop-opacity="0.6" />
            <stop offset="100%" stop-color="#9333ea" stop-opacity="0.8" />
          </linearGradient>
        </defs>
        <!-- Top Face -->
        <polygon points="50,15 85,32 50,50 15,32" fill="url(#gradTop)" stroke="#ffffff" stroke-width="1.5" stroke-opacity="0.6" stroke-linejoin="round"/>
        <!-- Left Face -->
        <polygon points="15,32 50,50 50,85 15,67" fill="url(#gradLeft)" stroke="#ffffff" stroke-width="1.5" stroke-opacity="0.3" stroke-linejoin="round"/>
        <!-- Right Face -->
        <polygon points="85,32 85,67 50,85 50,50" fill="url(#gradRight)" stroke="#ffffff" stroke-width="1.5" stroke-opacity="0.3" stroke-linejoin="round"/>
        <!-- Inner Center Wireframe Edges -->
        <path d="M50 50 L50 85 M50 50 L15 32 M50 50 L85 32" stroke="#ffffff" stroke-width="2" stroke-opacity="0.9" stroke-linecap="round"/>
      </svg>
      GenCAD 3D
    </div>
  </header>

  <main class="main-container">
    <aside class="sidebar glass-panel">
      <div class="tabs">
        <button class="tab-btn active" data-mode="text">Text to 3D</button>
        <button class="tab-btn" data-mode="image">Image to 3D</button>
      </div>

      <div id="textModePanel">
        <div class="input-group">
          <label>Prompt</label>
          <textarea id="promptInput" class="form-control" placeholder="A detailed 3D model of a futuristic sports car..."></textarea>
        </div>
      </div>

      <div id="imageModePanel" class="hidden">
        <div class="input-group">
          <label>Upload Image</label>
          <div class="file-drop-area" id="dropArea">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path>
            </svg>
            <div>Drag & drop an image here or click to browse</div>
            <input type="file" id="fileInput" class="hidden" accept="image/*">
            <img id="imagePreview" class="hidden" alt="Preview">
          </div>
        </div>
      </div>

      <div class="input-group">
        <label>Seed (0 for random)</label>
        <input type="number" id="seedInput" class="form-control" value="0" min="0">
      </div>

      <div class="input-group">
        <label>CFG Scale</label>
        <div class="slider-container">
          <input type="range" id="cfgInput" min="1.5" max="10" step="0.5" value="7.5">
          <span class="slider-val" id="cfgVal">7.5</span>
        </div>
      </div>

      <div class="input-group">
        <label>Sampling Steps</label>
        <div class="slider-container">
          <input type="range" id="stepsInput" min="10" max="50" step="1" value="12">
          <span class="slider-val" id="stepsVal">12</span>
        </div>
      </div>

      <button id="generateBtn" class="btn-primary">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
        Generate 3D Model
      </button>
    </aside>

    <section class="viewer-section">
      <div class="viewer-container glass-panel">
        <div class="viewer-placeholder" id="viewerPlaceholder">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5"></path>
          </svg>
          <h2>Your 3D model will appear here</h2>
        </div>
        
        <div class="loader" id="loader">
          <div class="spinner"></div>
          <div class="loader-text">Forging 3D Model...</div>
        </div>

        <model-viewer 
          id="modelViewer" 
          class="hidden"
          alt="Generated 3D Model" 
          auto-rotate 
          camera-controls 
          shadow-intensity="1"
          exposure="1.2">
        </model-viewer>

        <button id="downloadBtn" class="btn-download hidden">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          Download GLB
        </button>
      </div>
    </section>
  </main>
`;

// Logic
let currentMode = 'text';
let uploadedImageData = null;
let uploadedFile = null;
let currentBlobUrl = null;

// Elements
const tabBtns = document.querySelectorAll('.tab-btn');
const textModePanel = document.getElementById('textModePanel');
const imageModePanel = document.getElementById('imageModePanel');
const promptInput = document.getElementById('promptInput');
const dropArea = document.getElementById('dropArea');
const fileInput = document.getElementById('fileInput');
const imagePreview = document.getElementById('imagePreview');
const seedInput = document.getElementById('seedInput');
const cfgInput = document.getElementById('cfgInput');
const cfgVal = document.getElementById('cfgVal');
const stepsInput = document.getElementById('stepsInput');
const stepsVal = document.getElementById('stepsVal');
const generateBtn = document.getElementById('generateBtn');
const loader = document.getElementById('loader');
const viewerPlaceholder = document.getElementById('viewerPlaceholder');
const modelViewer = document.getElementById('modelViewer');
const downloadBtn = document.getElementById('downloadBtn');

// Sliders
cfgInput.addEventListener('input', (e) => cfgVal.textContent = e.target.value);
stepsInput.addEventListener('input', (e) => stepsVal.textContent = e.target.value);

// Tabs
tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    tabBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentMode = btn.dataset.mode;
    
    if (currentMode === 'text') {
      textModePanel.classList.remove('hidden');
      imageModePanel.classList.add('hidden');
    } else {
      textModePanel.classList.add('hidden');
      imageModePanel.classList.remove('hidden');
    }
  });
});

// File Upload
dropArea.addEventListener('click', () => fileInput.click());
dropArea.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropArea.classList.add('dragover');
});
dropArea.addEventListener('dragleave', () => dropArea.classList.remove('dragover'));
dropArea.addEventListener('drop', (e) => {
  e.preventDefault();
  dropArea.classList.remove('dragover');
  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
    handleFile(e.dataTransfer.files[0]);
  }
});
fileInput.addEventListener('change', (e) => {
  if (e.target.files && e.target.files[0]) {
    handleFile(e.target.files[0]);
  }
});

function handleFile(file) {
  if (!file.type.startsWith('image/')) {
    alert('Please upload an image file.');
    return;
  }
  const reader = new FileReader();
  uploadedFile = file;
  reader.onload = (e) => {
    uploadedImageData = e.target.result;
    imagePreview.src = uploadedImageData;
    imagePreview.classList.remove('hidden');
    dropArea.querySelector('svg').classList.add('hidden');
    dropArea.querySelector('div').classList.add('hidden');
  };
  reader.readAsDataURL(file);
}

// Generate
generateBtn.addEventListener('click', async () => {
  if (currentMode === 'text' && !promptInput.value.trim()) {
    alert('Please enter a prompt.');
    return;
  }
  if (currentMode === 'image' && !uploadedImageData) {
    alert('Please upload an image.');
    return;
  }

  // Setup UI for loading
  generateBtn.disabled = true;
  loader.classList.add('active');
  viewerPlaceholder.classList.add('hidden');
  modelViewer.classList.add('hidden');
  downloadBtn.classList.add('hidden');

  try {
    const formData = new FormData();
    formData.append('mode', currentMode);
    formData.append('seed', seedInput.value);
    formData.append('cfg_scale', cfgInput.value);
    formData.append('steps', stepsInput.value);

    if (currentMode === 'text') {
      formData.append('prompt', promptInput.value.trim());
    } else {
      formData.append('image', uploadedFile);
      loader.querySelector('.loader-text').textContent = "Uploading Image & Forging...";
    }

    const response = await fetch('http://localhost:3001/api/generate', {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(`API Error: ${response.status} - ${JSON.stringify(err.error)}`);
    }

    const contentType = response.headers.get('content-type');
    let blobUrl;

    if (contentType && contentType.includes('application/json')) {
      const data = await response.json();
      console.log("Frontend received data:", data);
      
      // Handle the case where JSON has base64 data or a URL
      let base64Data = null;
      let directUrl = null;
      
      if (data.artifacts && data.artifacts[0]) {
        if (data.artifacts[0].finishReason === 'CONTENT_FILTERED') {
          throw new Error('Your prompt or image was blocked by NVIDIA\'s safety and content filters. Please try a different input.');
        }
        
        if (data.artifacts[0].base64) {
          base64Data = data.artifacts[0].base64;
        } else if (data.artifacts[0].url) {
          directUrl = data.artifacts[0].url;
        }
      } else if (data.b64_json) {
        base64Data = data.b64_json;
      }
      
      if (base64Data) {
        const byteCharacters = atob(base64Data);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: 'model/gltf-binary' });
        blobUrl = URL.createObjectURL(blob);
      } else if (directUrl) {
        blobUrl = directUrl;
      } else {
        throw new Error(`API returned success, but missing 3D data. Response: ${JSON.stringify(data)}`);
      }
    } else {
      // Assuming direct binary blob response
      const blob = await response.blob();
      blobUrl = URL.createObjectURL(blob);
    }

    if (blobUrl) {
      currentBlobUrl = blobUrl;
      modelViewer.src = blobUrl;
      modelViewer.classList.remove('hidden');
      downloadBtn.classList.remove('hidden');
    }
  } catch (err) {
    console.error(err);
    alert('Generation failed: ' + err.message);
    viewerPlaceholder.classList.remove('hidden');
  } finally {
    loader.classList.remove('active');
    generateBtn.disabled = false;
  }
});

// Download
downloadBtn.addEventListener('click', () => {
  if (!currentBlobUrl) return;
  const a = document.createElement('a');
  a.href = currentBlobUrl;
  a.download = `gencad-3d-model-${Date.now()}.glb`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
});
