AI Chatbot Using LangChain

An interactive AI chatbot built using Next.js, LangChain.js, and Groq. It can answer questions on different topics, explain concepts, generate code, and display responses in Markdown format.

Features

- AI-powered conversations on different topics.
- LangChain.js integration.
- Groq API for generating AI responses.
- Chat history saved in browser local storage.
- Start new conversations.
- Clear chat history.
- Markdown formatting for headings, tables, lists, and code blocks.
- Responsive dark-themed user interface.
- Loading indicators and error handling.
- Secure API key management using environment variables.

Technologies Used

- Next.js
- React
- TypeScript
- Tailwind CSS
- LangChain.js
- Groq API
- React Markdown
- Remark GFM

Project Structure

ai-chatbot/
├── app/
│   ├── api/
│   │   └── chat/
│   │       └── route.ts
│   ├── page.tsx
│   └── layout.tsx
├── public/
├── package.json
├── package-lock.json
├── .gitignore
└── README.md

Installation and Setup

1. Clone the repository

git clone https://github.com/Padmavathi-GR/ai-chatbot-langchain.git

2. Open the project folder

cd ai-chatbot-langchain

3. Install dependencies

npm install

4. Configure the API key

Create a ".env.local" file in the project root and add:

GROQ_API_KEY=your_groq_api_key

Replace the placeholder with your own Groq API key.

Important: Never upload your ".env.local" file or share your API key.

5. Run the application

npm run dev

Open http://localhost:3000 in your browser.

AI Model

The application uses the "openai/gpt-oss-120b" model through the LangChain.js "ChatGroq" integration.

Chat History

Previous conversations are stored in browser local storage and remain available in the same browser.

Author

Padmavathi G R

GitHub Repository

https://github.com/Padmavathi-GR/ai-chatbot-langchain