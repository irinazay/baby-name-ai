# MY BABY NAME

**🚀 Live Application:** [https://ai-names-b915e.web.app](https://ai-names-b915e.web.app)

MY BABY NAME is a full-stack application designed to help people find the perfect name for their child. It leverages Google's Gemini AI to generate personalized name suggestions based on detailed user preferences and allows users to save and manage their favorite choices.

## Features

-   **AI-Powered Generation:** Utilizes Google Gemini Pro (`gemini-3-flash-preview`) to suggest names based on gender, origin, themes (e.g., "classic", "nature"), and starting letters.
-   **Smart Preferences:** Tailor results with specific criteria to find unique or traditional names.
-   **Favorites List:** Save names along with their meanings and AI-generated explanations.
-   **Management:** View all saved names and remove ones you no longer like.
-   **Secure & Robust:** Includes input validation, rate limiting, and secure database storage.

## Tech Stack

### Backend
-   **Runtime:** Node.js, Express.js
-   **Database:** PostgreSQL
-   **AI:** Google Generative AI SDK
-   **Hosting:** Google Cloud

### Frontend
-   **Framework:** React / Modern JavaScript
-   **Hosting:** Firebase Hosting

## Getting Started

### Prerequisites

-   Node.js (v14 or later)
-   PostgreSQL installed and running locally.

### Installation

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd baby-name-ai
    ```

2.  **Install Backend Dependencies:**
    ```bash
    cd backend
    npm install
    ```

3.  **Install Frontend Dependencies:**
    ```bash
    cd ../frontend
    npm install
    ```

### Configuration

1.  **Database:** Create a PostgreSQL database and the `saved_names` table (refer to backend documentation for SQL schema).

2.  **Environment Variables:**
    Create `.env` files in the `backend` and `frontend` directories using the provided examples:
    ```bash
    cp backend/.env.example backend/.env
    cp frontend/.env.example frontend/.env
    ```
    Update the `.env` files with your specific configuration (database credentials, API keys, etc.).

### Running Locally

To run the full stack locally, open two terminal windows:

**Terminal 1 (Backend):**
```bash
npm run dev
```

**Terminal 2 (Frontend):**
```bash
npm run dev
```