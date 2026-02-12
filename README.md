# Blood Lab Analyzer

**Blood Lab Analyzer** is a modern, AI-powered web application designed to help users interpret their blood test results. By leveraging Google's **Gemini 2.5 Flash** model, the application provides instant, professional-grade analysis of blood markers, offering clarity on health status and potential concerns.

## 🚀 Features

-   **📄 PDF Upload & Extraction**: Seamlessly upload blood test PDF reports. The system automatically extracts text and identifies key markers (using `pdf-extraction`).
-   **📝 Manual Data Entry**: Manually input specific blood markers and values for targeted analysis.
-   **🤖 AI-Powered Analysis**: Utilizes **Google Gemini 2.5 Flash** to:
    -   Identify markers and their values.
    -   Compare values against standard adult ranges.
    -   Provide professional interpretations and a general health summary.
-   **📊 Interactive Dashboard**: A clean, responsive React-based interface to view and manage your health data.
-   **🐳 Dockerized**: Fully containerized with Docker for easy deployment and consistent development environments.

## 🛠️ Tech Stack

### Client
-   **Framework**: React (Vite)
-   **Styling**: TailwindCSS
-   **State Management**: React Hooks
-   **HTTP Client**: Axios
-   **Icons**: Lucide React

### Server
-   **Runtime**: Node.js
-   **Framework**: Express.js
-   **AI Integration**: Google Generative AI SDK (`@google/generative-ai`)
-   **PDF Processing**: `pdf-extraction`
-   **File Handling**: Multer

### DevOps
-   **Containerization**: Docker & Docker Compose

## 📦 Getting Started

### Prerequisites

-   [Node.js](https://nodejs.org/) (v18+ recommended)
-   [Docker Desktop](https://www.docker.com/products/docker-desktop/)
-   **Google Cloud API Key** with access to Gemini API.

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/Ry4n520/auvem-kitahack.git
    cd auvem-kitahack
    ```

2.  **Environment Setup:**
    -   Navigate to the `server` directory.
    -   Create a `.env` file based on `.env.example` (if available) or simply add:
        ```env
        PORT=3000
        GEMINI_API_KEY=your_google_ai_api_key_here
        ```

### Running the Application

#### Option 1: Using Docker (Recommended)

Run the entire stack with a single command:

```bash
docker-compose up --build
```
-   **Client**: http://localhost:80
-   **Server**: http://localhost:3000

#### Option 2: Manual Setup

1.  **Start the Server:**
    ```bash
    cd server
    npm install
    node server.js
    ```
    _Server runs on http://localhost:3000_

2.  **Start the Client:**
    ```bash
    cd client
    npm install
    npm run dev
    ```
    _Client typically runs on http://localhost:5173 (check console output)_

## 📡 API Endpoints

### `POST /api/upload`
Uploads a PDF file for text extraction and initial AI processing.
-   **Body**: `multipart/form-data` with `file` field.
-   **Response**: JSON containing extracted markers and initial analysis.

### `POST /api/analyze`
Analyzes a list of blood markers.
-   **Body**: JSON object with `markers` array.
-   **Response**: JSON containing status ("Normal", "High", etc.) and detailed interpretation for each marker.

## 🛡️ License

This project is licensed under the ISC License.