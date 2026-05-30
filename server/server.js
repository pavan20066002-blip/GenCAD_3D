import express from 'express';
import cors from 'cors';
import axios from 'axios';
import multer from 'multer';
import dotenv from 'dotenv';
import fs from 'fs';

// Load variables from .env (in project root)
dotenv.config({ path: '../.env' });

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Set up multer for temporary file storage
const upload = multer({ dest: 'uploads/' });

const API_KEY = process.env.NVIDIA_API_KEY;
const API_URL = "https://ai.api.nvidia.com/v1/genai/microsoft/trellis";
const NVCF_ASSET_URL = "https://api.nvcf.nvidia.com/v2/nvcf/assets";

app.post('/api/generate', upload.single('image'), async (req, res) => {
  try {
    const { mode, prompt, seed, cfg_scale, steps } = req.body;
    let imageAssetId = null;

    if (mode === 'image' && req.file) {
      console.log("Uploading image to NVCF...");
      let uploadRetries = 3;
      while (uploadRetries > 0) {
        try {
          // 1. Create NVCF Asset
          const createRes = await axios.post(NVCF_ASSET_URL, {
            contentType: req.file.mimetype,
            description: "reference image"
          }, {
            headers: {
              'Authorization': `Bearer ${API_KEY}`,
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            timeout: 30000
          });
          
          const { assetId, uploadUrl } = createRes.data;

          // 2. Upload file binary
          const fileData = fs.readFileSync(req.file.path);
          await axios.put(uploadUrl, fileData, {
            headers: {
              'Content-Type': req.file.mimetype,
              'x-amz-meta-nvcf-asset-description': 'reference image'
            },
            timeout: 60000
          });
          imageAssetId = assetId;
          console.log("Uploaded image successfully! Asset ID:", imageAssetId);
          break; // Success, exit loop
        } catch (err) {
          const isNetworkError = err.code && (err.code === 'ENOTFOUND' || err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT');
          const is500 = err.response && err.response.status >= 500;
          
          if ((is500 || isNetworkError) && uploadRetries > 1) {
            console.warn(`NVCF Upload Error (${err.code || '500'}). Retrying... (${uploadRetries - 1} attempts left)`);
            uploadRetries--;
            await new Promise(resolve => setTimeout(resolve, 2000));
          } else {
            throw err;
          }
        }
      }
      
      // Clean up temp file
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
    }

    let finalSeed = parseInt(seed);
    if (isNaN(finalSeed) || finalSeed === 0) {
      finalSeed = Math.floor(Math.random() * 1000000);
    }

    let safeCfg = parseFloat(cfg_scale) || 7.5;
    safeCfg = Math.max(1.5, Math.min(10, safeCfg));

    let safeSteps = parseInt(steps) || 12;
    safeSteps = Math.max(10, Math.min(50, safeSteps));

    const payload = {
      mode: mode,
      output_format: 'glb',
      seed: finalSeed,
      ss_cfg_scale: safeCfg,
      slat_cfg_scale: 3, // Required for proper prompt adherence
      slat_sampling_steps: safeSteps
    };

    let nvcfAssetReferences = '';

    if (mode === 'text') {
      payload.prompt = prompt;
    } else {
      payload.image = `data:${req.file.mimetype};asset_id,${imageAssetId}`;
      nvcfAssetReferences = imageAssetId;
    }

    console.log("Generating 3D model with payload:", JSON.stringify(payload));

    // 3. Generate 3D Model with Retry Logic
    let genRes;
    let retries = 3;
    while (retries > 0) {
      try {
        let headers = {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        };
        if (nvcfAssetReferences) {
          headers['NVCF-INPUT-ASSET-REFERENCES'] = nvcfAssetReferences;
        }

        genRes = await axios.post(API_URL, payload, {
          headers: headers,
          timeout: 300000 // 5 minutes
        });
        break; // Success, exit loop
      } catch (err) {
        const isNetworkError = err.code && (err.code === 'ENOTFOUND' || err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT');
        const is500 = err.response && err.response.status >= 500;
        
        if ((is500 || isNetworkError) && retries > 1) {
          console.warn(`NVIDIA API Error (${err.code || '500'}). Retrying in 2 seconds... (${retries - 1} attempts left)`);
          retries--;
          await new Promise(resolve => setTimeout(resolve, 2000));
        } else {
          throw err; // Throw if it's a 4xx error or we're out of retries
        }
      }
    }

    console.log("Success! Data keys:", Object.keys(genRes.data));
    if (genRes.data.artifacts && genRes.data.artifacts.length > 0) {
      console.log("Artifacts[0] keys:", Object.keys(genRes.data.artifacts[0]));
    } else {
      console.log("No artifacts found. Full data:", JSON.stringify(genRes.data).substring(0, 500));
    }

    res.json(genRes.data);
  } catch (error) {
    const errData = error.response?.data || error.message;
    console.error("Error generating 3D model:", errData);
    res.status(500).json({ error: errData });
  }
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Backend proxy server running on http://localhost:${PORT}`);
});
