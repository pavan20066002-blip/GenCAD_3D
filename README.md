# GenCAD 3D

GenCAD 3D is an AI-powered web application that generates 3D models from text prompts or reference images. Built with Vite and powered by NVIDIA's Trellis API, it lets users describe an object or upload an image to produce downloadable GLB 3D models with adjustable parameters for fine-tuned results.

---

## Features

- **Text-to-3D**: Describe any object in natural language and generate a 3D model.
- **Image-to-3D**: Upload a reference image to create a matching 3D model.
- **Adjustable Parameters**: Fine-tune generation with seed, CFG scale, and sampling steps.
- **GLB Export**: Download generated models in the widely-supported GLB format.
- **3D Viewer**: Preview generated models directly in the browser using `<model-viewer>`.

---

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | HTML, CSS, JavaScript (Vite)        |
| Backend    | Node.js, Express                    |
| API        | NVIDIA Trellis (NIM)                |
| 3D Viewer  | Google `<model-viewer>`             |
| Fonts      | Google Fonts (Outfit)               |

---

## Prerequisites

- **Node.js** v18 or higher
- **NVIDIA API Key** — obtain one from [NVIDIA NIM](https://build.nvidia.com/)

---

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/GenCAD_3D.git
cd GenCAD_3D
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root:

```env
VITE_API_KEY=your_nvidia_api_key_here
```

### 4. Start the Backend Server

```bash
node server.js
```

The backend proxy runs on `http://localhost:3001`.

### 5. Start the Frontend Dev Server

```bash
npm run dev
```

Open the URL shown in your terminal (typically `http://localhost:5173`).

---

## Project Structure

```
GenCAD_3D/
├── api/                # API-related utilities
├── public/             # Static assets (favicon, etc.)
├── src/
│   ├── assets/         # Images and media
│   ├── main.js         # Frontend application logic
│   └── style.css       # Application styles
├── uploads/            # Temporary image uploads (auto-created)
├── server.js           # Express backend proxy server
├── vite.config.js      # Vite configuration
├── index.html          # HTML entry point
├── package.json        # Dependencies and scripts
└── .env                # Environment variables (not committed)
```

---

## Usage

1. **Text Mode**: Select "Text" mode, type a description (e.g., "a red sports car"), adjust parameters, and click Generate.
2. **Image Mode**: Select "Image" mode, upload a reference image, and click Generate.
3. **Download**: Once the 3D model is generated, preview it in the viewer and download the `.glb` file.

---

## API Reference

The backend exposes a single endpoint:

### `POST /api/generate`

| Parameter   | Type     | Description                              |
|-------------|----------|------------------------------------------|
| `mode`      | string   | `text` or `image`                        |
| `prompt`    | string   | Text description (text mode only)        |
| `image`     | file     | Reference image (image mode only)        |
| `seed`      | number   | Random seed (0 for random)               |
| `cfg_scale` | number   | CFG scale (1.5–10, default 7.5)          |
| `steps`     | number   | Sampling steps (10–50, default 12)       |

---

## License

This project is for educational and personal use.

---

## Author

**Pavan**
