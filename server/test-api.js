import dotenv from 'dotenv';
dotenv.config({ path: '../.env' });

const API_KEY = process.env.NVIDIA_API_KEY;
const API_URL = "https://ai.api.nvidia.com/v1/genai/microsoft/trellis";

async function test() {
  const payload = {
    mode: "text",
    prompt: "A detailed 3D model of a vintage camera",
    output_format: "glb",
    seed: 0,
    ss_cfg_scale: 7.5,
    slat_sampling_steps: 25
  };

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const err = await response.text();
    console.error("Error:", response.status, err);
  } else {
    console.log("Success! Status:", response.status);
    const data = await response.json();
    console.log("Keys returned:", Object.keys(data));
    console.log("Data:", JSON.stringify(data).substring(0, 500));
  }
}

test();
