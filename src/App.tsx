import React, { useState, useEffect, useRef } from 'react';
import { Menu, Plus, Mic, ArrowUp, Globe, RefreshCw, X, Bot, User, Sparkles, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// --- External Knowledge Fetcher (Wikipedia) ---
async function fetchExternalAnswer(query: string): Promise<string> {
  try {
    const res = await fetch(`https://en.wikipedia.org/w/api.php?action=query&format=json&prop=extracts&exsentences=6&exlimit=1&explaintext=1&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrlimit=1&origin=*`);
    const data = await res.json();
    
    if (data.query && data.query.pages) {
      const pages = data.query.pages;
      const pageId = Object.keys(pages)[0];
      const extract = pages[pageId].extract;
      
      if (extract && extract.trim().length > 0) {
        return extract;
      }
    }
    return "I couldn't find specific information about that on the internet. However, as **PRD** (created by **Piyush Ranjan Das**), I'm always learning! Could you try rephrasing your question?";
  } catch (e) {
    return "Oops! I encountered a network error while searching the internet. Please check your connection.";
  }
}

async function getAnswer(input: string): Promise<string> {
  const lowerInput = input.toLowerCase();
  
  // Core Identity Prompt
  if (lowerInput.includes('creator') || lowerInput.includes('owner') || lowerInput.includes('made you') || lowerInput.includes('piyush')) {
    return "I am **PRD**, an advanced and highly intelligent AI assistant. My owner and creator is **Piyush Ranjan Das**. I am here to help people by providing accurate, helpful, and friendly answers!";
  }
  if (lowerInput.includes('who are you') || lowerInput.includes('your name') || lowerInput.includes('identity')) {
    return "I am **PRD**, an advanced AI assistant created by **Piyush Ranjan Das**. I have access to the internet to provide real-time information. How can I help you today?";
  }
  if (lowerInput.includes('hello') || lowerInput.includes('hi ') || lowerInput === 'hi' || lowerInput.includes('hey')) {
    return "Hello! I am **PRD**, created by **Piyush Ranjan Das**. How can I assist you today?";
  }
  
  // Fallback to Internet Search (Wikipedia)
  return await fetchExternalAnswer(input);
}

// --- Types ---
type Message = {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  isTyping?: boolean;
};

// --- Components ---
export default function App() {
  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem('prd_chat_history');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse chat history");
      }
    }
    return [];
  });
  const [input, setInput] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Save to local storage whenever messages change
  useEffect(() => {
    localStorage.setItem('prd_chat_history', JSON.stringify(messages));
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [input]);

  const handleSend = async (textToSend: string = input) => {
    if (!textToSend.trim()) return;

    const userText = textToSend.trim();
    const newUserMsg: Message = { id: Date.now().toString(), text: userText, sender: 'user' };
    
    setMessages(prev => [...prev, newUserMsg]);
    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';

    // Add typing indicator
    const typingId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, { id: typingId, text: '', sender: 'bot', isTyping: true }]);

    try {
      // Get answer from local identity or Wikipedia
      const answer = await getAnswer(userText);

      // Simulate streaming effect for the UI
      const chunks = answer.split(/(?<=\s|-)/); // Split by words/spaces to stream naturally
      let fullText = '';
      
      for (const chunk of chunks) {
        fullText += chunk;
        setMessages(prev => prev.map(msg => 
          msg.id === typingId 
            ? { ...msg, text: fullText, isTyping: true } 
            : msg
        ));
        // Wait a tiny bit to simulate typing speed
        await new Promise(r => setTimeout(r, 25)); 
      }
      
      // Done streaming
      setMessages(prev => prev.map(msg => 
        msg.id === typingId 
          ? { ...msg, isTyping: false } 
          : msg
      ));
    } catch (error) {
      console.error("Error:", error);
      setMessages(prev => prev.map(msg => 
        msg.id === typingId 
          ? { ...msg, text: "Oops! Something went wrong.", isTyping: false } 
          : msg
      ));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const startNewChat = () => {
    setMessages([]);
    localStorage.removeItem('prd_chat_history');
    setIsSidebarOpen(false);
  };

  return (
    <div className="flex flex-col h-screen bg-white text-slate-900 font-sans overflow-hidden relative">
      
      {/* Mobile/Desktop Drawer */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black/20 z-40"
            />
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
              className="fixed inset-y-0 left-0 w-72 bg-slate-50 border-r border-slate-200 z-50 flex flex-col"
            >
              <div className="p-4 flex items-center justify-between border-b border-slate-200">
                <div className="font-semibold text-lg text-slate-800">Menu</div>
                <button onClick={() => setIsSidebarOpen(false)} className="p-2 text-slate-500 hover:bg-slate-200 rounded-full transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-4 flex-1 overflow-y-auto">
                <button 
                  onClick={startNewChat}
                  className="w-full flex items-center gap-3 px-4 py-3 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 transition-colors text-slate-700 font-medium shadow-sm"
                >
                  <Plus className="w-5 h-5" />
                  New Chat
                </button>
                
                <div className="mt-8">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 px-2">About PRD</p>
                  <div className="space-y-1">
                    <a href="https://prdeditz.ct.ws/" target="_blank" rel="noreferrer" className="block px-4 py-2 text-sm text-slate-600 hover:bg-slate-200 rounded-lg transition-colors">
                      Visit Website
                    </a>
                    <a href="mailto:piyushranjandasd@gmail.com" className="block px-4 py-2 text-sm text-slate-600 hover:bg-slate-200 rounded-lg transition-colors">
                      Contact Email
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Top Header */}
      <header className="flex items-center justify-between p-4 z-10 bg-white">
        <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
          <Menu className="w-6 h-6" />
        </button>
        <div className="font-semibold text-lg text-slate-800 tracking-tight">PRD</div>
        <button onClick={startNewChat} className="p-2 text-slate-600 hover:bg-slate-100 rounded-full transition-colors" title="New Chat">
          <RefreshCw className="w-5 h-5" />
        </button>
      </header>

      {/* Main Content Area */}
      {messages.length === 0 ? (
        /* Empty State (ChatGPT Style) */
        <div className="flex-1 flex flex-col items-center justify-center px-4 pb-20">
          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl sm:text-4xl font-semibold text-slate-800 mb-8 text-center tracking-tight"
          >
            What can I help with?
          </motion.h1>
          
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex flex-wrap justify-center gap-3 max-w-2xl"
          >
            <button 
              onClick={() => handleSend("Who is your creator?")}
              className="flex items-center gap-2 px-5 py-3 bg-white border border-slate-200 rounded-full text-slate-700 hover:bg-slate-50 shadow-sm transition-all hover:shadow-md"
            >
              <Sparkles className="w-4 h-4 text-blue-500" />
              <span className="text-sm font-medium">Who created you?</span>
            </button>
            <button 
              onClick={() => handleSend("What is the latest news in technology today?")}
              className="flex items-center gap-2 px-5 py-3 bg-white border border-slate-200 rounded-full text-slate-700 hover:bg-slate-50 shadow-sm transition-all hover:shadow-md"
            >
              <Globe className="w-4 h-4 text-blue-500" />
              <span className="text-sm font-medium">Latest Tech News</span>
            </button>
            <button 
              onClick={() => handleSend("Explain quantum computing in simple terms.")}
              className="flex items-center gap-2 px-5 py-3 bg-white border border-slate-200 rounded-full text-slate-700 hover:bg-slate-50 shadow-sm transition-all hover:shadow-md"
            >
              <Search className="w-4 h-4 text-blue-500" />
              <span className="text-sm font-medium">Explain a concept</span>
            </button>
          </motion.div>
        </div>
      ) : (
        /* Chat State */
        <div className="flex-1 overflow-y-auto px-4 pb-32 pt-4 scroll-smooth">
          <div className="max-w-3xl mx-auto space-y-8">
            {messages.map((msg) => (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                key={msg.id} 
                className={`flex gap-4 ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
              >
                {/* Bot Icon (Only for bot) */}
                {msg.sender === 'bot' && (
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-sm mt-1">
                    <Bot className="w-5 h-5" />
                  </div>
                )}

                {/* Message Content */}
                <div className={`max-w-[85%] sm:max-w-[75%] ${
                  msg.sender === 'user' 
                    ? 'bg-blue-600 text-white rounded-3xl px-5 py-3 shadow-sm' 
                    : 'text-slate-800 pt-1.5'
                }`}>
                  {msg.isTyping && !msg.text ? (
                    <div className="flex gap-1 items-center h-6 px-2">
                      <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} className="w-2 h-2 bg-slate-400 rounded-full" />
                      <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} className="w-2 h-2 bg-slate-400 rounded-full" />
                      <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} className="w-2 h-2 bg-slate-400 rounded-full" />
                    </div>
                  ) : (
                    <div className={`whitespace-pre-wrap leading-relaxed text-[16px] ${msg.sender === 'bot' ? 'markdown-body' : ''}`}>
                      {msg.sender === 'bot' ? (
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.text}</ReactMarkdown>
                      ) : (
                        msg.text
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
            <div ref={messagesEndRef} className="h-4" />
          </div>
        </div>
      )}

      {/* Floating Input Area */}
      <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-white via-white to-transparent pt-10 pb-6 px-4">
        <div className="max-w-3xl mx-auto flex items-end gap-2 bg-slate-100 rounded-[32px] px-3 py-2.5 shadow-sm border border-slate-200 focus-within:border-blue-400 transition-all">
          <button className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded-full transition-colors mb-0.5 flex-shrink-0">
            <Plus className="w-6 h-6" />
          </button>
          
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask PRD..."
            className="flex-1 max-h-32 min-h-[24px] bg-transparent border-none outline-none focus:outline-none focus:ring-0 focus:border-none resize-none py-2 px-2 text-[16px] text-slate-800 placeholder:text-slate-500"
            rows={1}
            style={{ boxShadow: 'none' }}
          />
          
          {input.trim() ? (
            <button
              onClick={() => handleSend()}
              className="p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors mb-0.5 shadow-md flex-shrink-0"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
          ) : (
            <button className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded-full transition-colors mb-0.5 flex-shrink-0">
              <Mic className="w-5 h-5" />
            </button>
          )}
        </div>
        <div className="text-center mt-3 text-xs text-slate-400">
          PRD can make mistakes. Check important info.
        </div>
      </div>
    </div>
  );
}
