"use client";

import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type Message = {
  role: "user" | "assistant";
  content: string;
};

type Chat = {
  id: number;
  title: string;
  messages: Message[];
};

export default function Home() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChat, setActiveChat] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const currentChat = chats.find((chat) => chat.id === activeChat);
  const messages = currentChat?.messages || [];

  // Load saved chats
  useEffect(() => {
    try {
      const savedChats = localStorage.getItem("ai-chat-history");

      if (savedChats) {
        const parsedChats: Chat[] = JSON.parse(savedChats);

        if (Array.isArray(parsedChats)) {
          setChats(parsedChats);

          if (parsedChats.length > 0) {
            setActiveChat(parsedChats[0].id);
          }
        }
      }
    } catch (error) {
      console.error("Error loading chat history:", error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save chats
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("ai-chat-history", JSON.stringify(chats));
    }
  }, [chats, isLoaded]);

  // Create new chat
  function newChat() {
    if (loading) return;

    const id = Date.now();

    const newConversation: Chat = {
      id,
      title: "New Chat",
      messages: [],
    };

    setChats((prev) => [newConversation, ...prev]);
    setActiveChat(id);
    setInput("");
  }

  // Send message to AI
  async function sendMessage(text = input) {
    if (!text.trim() || loading || !isLoaded) return;

    let chatId = activeChat;

    if (chatId === null) {
      chatId = Date.now();

      const newConversation: Chat = {
        id: chatId,
        title: text.trim().slice(0, 25),
        messages: [],
      };

      setChats((prev) => [newConversation, ...prev]);
      setActiveChat(chatId);
    }

    const previousMessages =
      chats.find((chat) => chat.id === chatId)?.messages || [];

    const userMessage: Message = {
      role: "user",
      content: text.trim(),
    };

    const updatedMessages = [...previousMessages, userMessage];

    setChats((prev) =>
      prev.map((chat) =>
        chat.id === chatId
          ? {
              ...chat,
              title:
                chat.messages.length === 0
                  ? text.trim().slice(0, 25)
                  : chat.title,
              messages: updatedMessages,
            }
          : chat
      )
    );

    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      setChats((prev) =>
        prev.map((chat) =>
          chat.id === chatId
            ? {
                ...chat,
                messages: [
                  ...updatedMessages,
                  {
                    role: "assistant",
                    content:
                      typeof data.reply === "string"
                        ? data.reply
                        : JSON.stringify(data.reply),
                  },
                ],
              }
            : chat
        )
      );
    } catch (error) {
      setChats((prev) =>
        prev.map((chat) =>
          chat.id === chatId
            ? {
                ...chat,
                messages: [
                  ...updatedMessages,
                  {
                    role: "assistant",
                    content:
                      error instanceof Error
                        ? error.message
                        : "Unable to connect. Please try again.",
                  },
                ],
              }
            : chat
        )
      );
    } finally {
      setLoading(false);
    }
  }

  // Clear chat history
  function clearHistory() {
    if (loading) return;

    setChats([]);
    setActiveChat(null);
    setInput("");
  }

  return (
    <main className="min-h-screen bg-[#0b0b14] text-white flex">

      {/* Sidebar */}
      <aside className="w-64 bg-[#11111d] border-r border-white/10 p-4 hidden md:flex flex-col">

        <h1 className="text-2xl font-bold text-purple-400 mb-8">
          ✦ AI Chatbot
        </h1>

        <button
          onClick={newChat}
          disabled={loading || !isLoaded}
          className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50 rounded-xl py-3 font-semibold mb-6"
        >
          + New Chat
        </button>

        <div className="flex justify-between items-center mb-3">
          <p className="text-xs text-gray-500 uppercase tracking-wider">
            Recent Chats
          </p>

          <button
            onClick={clearHistory}
            disabled={loading}
            className="text-xs text-red-400 hover:text-red-300 disabled:opacity-50"
          >
            Clear
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2">
          {chats.map((chat) => (
            <button
              key={chat.id}
              onClick={() => setActiveChat(chat.id)}
              className={`w-full text-left p-3 rounded-lg text-sm truncate ${
                activeChat === chat.id
                  ? "bg-purple-600/30 text-purple-300"
                  : "hover:bg-white/5 text-gray-300"
              }`}
            >
              💬 {chat.title}
            </button>
          ))}

          {chats.length === 0 && (
            <p className="text-gray-600 text-sm">
              Your chats will appear here.
            </p>
          )}
        </div>

        <div className="border-t border-white/10 pt-4 text-sm text-gray-500">
          Powered by LangChain + Groq
        </div>
      </aside>

      {/* Main Chat Area */}
      <section className="flex-1 flex flex-col min-h-screen">

        {/* Header */}
        <header className="border-b border-white/10 px-6 py-5 flex justify-between items-center">
          <div>
            <h2 className="text-lg font-semibold">
              {currentChat?.title || "AI Assistant"}
            </h2>

            <p className="text-xs text-gray-500">
              Your intelligent AI companion
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={newChat}
              disabled={loading || !isLoaded}
              className="md:hidden bg-purple-600 px-3 py-2 rounded-lg text-sm disabled:opacity-50"
            >
              + New Chat
            </button>

            <div className="hidden sm:flex items-center gap-2 text-sm text-green-400">
              <span className="w-2 h-2 bg-green-400 rounded-full"></span>
              AI Online
            </div>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8">

          {!isLoaded ? (
            <p className="text-center text-gray-400 mt-20">
              Loading your conversations...
            </p>
          ) : messages.length === 0 ? (

            <div className="max-w-2xl mx-auto text-center mt-16 md:mt-28">
              <div className="text-5xl mb-5">✦</div>

              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                What can I help you with?
              </h2>

              <p className="text-gray-400 mb-10">
                Ask me anything. Let's explore ideas together.
              </p>

              <div className="grid sm:grid-cols-2 gap-3 text-left">
                {[
                  "Explain artificial intelligence",
                  "Write a Python program",
                  "Give me study tips",
                  "Tell me an interesting fact",
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => sendMessage(suggestion)}
                    disabled={loading}
                    className="bg-[#171727] border border-white/10 hover:border-purple-500 rounded-xl p-4 text-sm text-gray-300 transition disabled:opacity-50"
                  >
                    ✨ {suggestion}
                  </button>
                ))}
              </div>
            </div>

          ) : (

            <div className="max-w-3xl mx-auto space-y-6">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex gap-3 ${
                    message.role === "user"
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >
                  {message.role === "assistant" && (
                    <div className="w-9 h-9 shrink-0 rounded-full bg-purple-600 flex items-center justify-center">
                      ✦
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] rounded-2xl px-5 py-3 leading-7 ${
                      message.role === "user"
                        ? "bg-purple-600 text-white"
                        : "bg-[#191929] border border-white/10 text-gray-200"
                    }`}
                  >
                    {message.role === "assistant" ? (
                      <div className="break-words overflow-x-auto [&_h1]:text-xl [&_h1]:font-bold [&_h1]:mb-3 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:mb-2 [&_h3]:font-semibold [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-1 [&_strong]:font-bold [&_code]:bg-black/30 [&_code]:px-1 [&_code]:rounded [&_pre]:bg-black/40 [&_pre]:p-3 [&_pre]:rounded-lg [&_pre]:overflow-x-auto [&_p]:mb-2 [&_a]:text-purple-300 [&_a]:underline [&_table]:border-collapse [&_table]:w-full [&_table]:my-3 [&_th]:border [&_th]:border-white/20 [&_th]:bg-purple-600/30 [&_th]:p-2 [&_td]:border [&_td]:border-white/20 [&_td]:p-2">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {message.content}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap break-words">
                        {message.content}
                      </p>
                    )}
                  </div>

                  {message.role === "user" && (
                    <div className="w-9 h-9 shrink-0 rounded-full bg-gray-700 flex items-center justify-center">
                      👤
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="text-purple-300 text-sm animate-pulse">
                  ✦ AI is thinking...
                </div>
              )}
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 md:p-6 border-t border-white/10">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center gap-2 bg-[#191929] border border-white/10 focus-within:border-purple-500 rounded-2xl p-2">

              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder="Ask anything..."
                disabled={!isLoaded || loading}
                className="flex-1 bg-transparent outline-none px-3 py-3 text-white placeholder-gray-500 min-w-0"
              />

              <button
                onClick={() => sendMessage()}
                disabled={loading || !input.trim() || !isLoaded}
                className="bg-purple-600 hover:bg-purple-700 disabled:opacity-40 rounded-xl px-5 py-3 font-semibold transition"
              >
                {loading ? "Thinking..." : "Send ↑"}
              </button>
            </div>

            <p className="text-center text-xs text-gray-600 mt-3">
              AI can make mistakes. Check important information.
            </p>
          </div>
        </div>

      </section>
    </main>
  );
}