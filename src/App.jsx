import React, { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Loader2, Sparkles } from "lucide-react";
import { query } from "./api";
import "./index.css";

function App() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hello! I am your AI assistant powered by Qwen. How can I help you today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = { role: "user", content: input.trim() };
    const newMessages = [...messages, userMessage];
    
    setMessages(newMessages);
    setInput("");
    setIsLoading(true);

    try {
      // Format messages for the API (if there are multimodal objects in previous messages, keep text)
      // We will map simple strings to standard chat format
      const apiMessages = newMessages.map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      const result = await query(apiMessages);
      
      if (result && result.choices && result.choices.length > 0) {
        const aiResponse = result.choices[0].message;
        setMessages([...newMessages, aiResponse]);
      } else {
        throw new Error("Invalid response format from API");
      }
    } catch (error) {
      console.error(error);
      const errorMessage = {
        role: "assistant",
        content: "Sorry, I encountered an error. Please check your console, ensure your token is valid, and try again.",
        isError: true
      };
      setMessages([...newMessages, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-container">
      {/* Background blobs for aesthetics */}
      <div className="blob blob-1"></div>
      <div className="blob blob-2"></div>
      
      <main className="chat-interface">
        <header className="chat-header">
          <div className="header-title">
            <div className="bot-icon-container glow">
              <Bot size={24} color="#FFF" />
            </div>
            <div>
              <h1>Qwen AI Assistant</h1>
              <span className="status">
                <span className="status-dot"></span> Online & Ready
              </span>
            </div>
          </div>
        </header>

        <div className="messages-container">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`message-wrapper ${message.role === "user" ? "user-wrapper" : "bot-wrapper"}`}
            >
              <div className="message-avatar">
                {message.role === "user" ? (
                  <User size={18} />
                ) : (
                  <Sparkles size={18} className="sparkle-icon" />
                )}
              </div>
              <div className={`message ${message.role === "user" ? "user-message" : "bot-message"} ${message.isError ? "error-message" : ""}`}>
                {message.content}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="message-wrapper bot-wrapper">
              <div className="message-avatar">
                <Sparkles size={18} className="sparkle-icon spinning" />
              </div>
              <div className="message bot-message loading-message">
                <Loader2 size={16} className="spinner" />
                <span>Thinking...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="input-container">
          <form onSubmit={handleSubmit} className="input-form">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me anything..."
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="send-button"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default App;
