# Plant-identification
FloraScan — Plant Identification App

FloraScan is a web application that identifies plants from uploaded images using the PlantNet API.

Features
Upload plant images
Identify plant species
Display plant name and confidence
Simple web interface
Tech Stack
HTML, CSS, JavaScript
Node.js & Express
Axios
Multer
PlantNet API
Setup

Install dependencies:

npm install

Create a .env file:

PORT=3000
PLANTNET_API_KEY=your_api_key

Run the application:

npm start

Then open:

http://localhost:3000
How It Works
Plant Image
    ↓
Frontend
    ↓
Node.js / Express
    ↓
PlantNet API
    ↓
