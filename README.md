# AI Workplace Productivity

A modern, responsive, frontend-only AI workplace productivity dashboard designed to help professionals streamline everyday tasks, generate professional emails, conduct research, and interact with an AI workplace assistant.

## Project Overview

AI Workplace Productivity is a SaaS-style web application that brings essential workplace productivity tools together in one dashboard.

The application features a clean, minimalist interface with a professional black, grey, and white colour palette, responsive layouts, and interactive tools.

This project is frontend-only and does not require a backend, database, authentication, or user registration.

## Features Implemented

### 1. Smart Email Generator
- Generate professional email content from user instructions.
- Multiple writing tones:
  - Formal
  - Friendly
  - Persuasive
- Generate email subjects and body content.
- Copy generated emails to the clipboard.

### 2. AI Research Assistant
- Enter research topics, questions, or article content.
- Generate structured summaries.
- Extract key insights.
- Provide useful recommendations.

### 3. AI Workplace Chatbox
- Interactive workplace assistant interface.
- Submit workplace-related questions and prompts.
- Receive relevant responses.
- Modern chat interface with temporary session history.

### 4. Dashboard & User Interface
- Modern SaaS dashboard layout.
- Sidebar navigation.
- Responsive mobile-friendly design.
- Clean cards, typography, and subtle borders.
- Separate input and output sections.
- Loading indicators and helpful empty states.

### 5. AI Disclaimer
Displays a disclaimer reminding users to review and verify AI-generated information before professional use.

## Technologies and Tools Used

- **React** – Building the user interface.
- **Tailwind CSS** – Styling and responsive layouts.
- **JavaScript** – Application functionality and interactions.
- **HTML5** – Application structure.
- **Lovable AI** – AI-assisted application development.
- **GitHub** – Source code management and project hosting.

## Setup Instructions

### Prerequisites
- Node.js installed.
- npm installed.
- Git installed.
- A code editor such as Visual Studio Code.

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/ai-workplace-productivity.git
```

### 2. Navigate to the Project Folder

```bash
cd ai-workplace-productivity
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

### 5. Open the Application

Open the local development URL displayed in your terminal, usually:

```text
http://localhost:5173
```

## Project Structure

```text
ai-workplace-productivity/
│
├── public/
├── src/
│   ├── components/
│   ├── pages/
│   ├── assets/
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│
├── index.html
├── package.json
├── tailwind.config.js
└── README.md
```

*Note: The project structure may vary depending on the Lovable-generated implementation.*

## Important Note

This application is designed as a frontend-only project. It does not use a backend, database, authentication system, or persistent data storage.

AI responses are simulated using frontend logic unless an external AI service is integrated separately.

## Future Improvements

- Integration with a real AI API.
- Export generated emails and research summaries.
- Additional professional writing tools.
- More advanced research capabilities.
- Customizable dashboard settings.

## Disclaimer

AI-generated content may contain inaccuracies. Users should review and verify all generated information before using it for professional purposes.

## License

This project is open-source and available for educational and personal development purposes under the MIT License.
