"use client";

import type React from "react";
import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Send,
  Bot,
  User,
  MessageCircle,
  Sparkles,
  Copy,
  ThumbsUp,
  ThumbsDown,
  RotateCcw,
} from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { useToast } from "@/hooks/use-toast";
import { CommingFileType } from "../providers/file-providers";
import { useFile } from "../providers/file-providers";
import { useRouter } from "next/navigation";
import MDEditor from "@uiw/react-md-editor";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  sources?: string[];
  isTyping?: boolean;
}

interface ChatInterfaceProps {
  filecontent?: CommingFileType;
}

export function ChatInterface({ filecontent }: ChatInterfaceProps) {
  const { t } = useLanguage();
  const { toast } = useToast();
  const { chatwithfile } = useFile();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const sendMessage = async () => {
    if (!input.trim() || loading || !filecontent) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    // Add typing indicator
    const typingMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      content: "",
      timestamp: new Date(),
      isTyping: true,
    };
    setMessages((prev) => [...prev, typingMessage]);

    try {
      const access_token = localStorage.getItem("access_token");
      if (!access_token) {
        throw new Error("No access token found");
      }

      // Call the chatwithfile function from your file provider

      const response = await chatwithfile(filecontent.id, access_token, input);

      console.log("response", response);

      if (response?.content) {
        // Remove typing indicator and add real response
        setMessages((prev) => {
          const withoutTyping = prev.filter((m) => !m.isTyping);
          return [
            ...withoutTyping,
            {
              id: (Date.now() + 2).toString(),
              role: "assistant",
              content: response.content || "Received an empty response",
              timestamp: new Date(),
              sources: [filecontent.filename],
            },
          ];
        });
      } else {
        throw new Error("Failed to get response from server");
      }
    } catch (error) {
      console.error("Chat error:", error);
      setMessages((prev) => {
        const withoutTyping = prev.filter((m) => !m.isTyping);
        return [
          ...withoutTyping,
          {
            id: (Date.now() + 2).toString(),
            role: "assistant",
            content: "Sorry, I encountered an error. Please try again.",
            timestamp: new Date(),
          },
        ];
      });

      localStorage.removeItem("access_token")
      router.push("/auth/signin");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const copyMessage = (content: string) => {
    navigator.clipboard.writeText(content);
    toast({
      title: "Copied!",
      description: "Message copied to clipboard",
    });
  };

  const clearChat = () => {
    setMessages([]);
    toast({
      title: "Chat cleared",
      description: "All messages have been removed",
    });
  };

  const suggestedQuestions = [
    "What is this document about?",
    "Can you summarize the main points?",
    "What are the key findings?",
    "Are there any important dates or numbers?",
    "What conclusions does the author make?",
  ];

  return (
    <div className="w-full h-full flex flex-col">
      <Card className="flex flex-col border-0 shadow-2xl bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl flex-1">
        <CardHeader className="border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
                <MessageCircle className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">
                  AI Assistant
                </CardTitle>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {filecontent ? (
                    <>
                      Ask me anything about{" "}
                      <span className="font-bold text-[#22c55e]">
                        {filecontent.filename}
                      </span>
                    </>
                  ) : (
                    "Please select a file first"
                  )}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                Online
              </Badge>
              {messages.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearChat}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  <RotateCcw className="h-4 w-4 mr-1" />
                  Clear
                </Button>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex flex-col p-0 h-full">
          {/* Chat messages container with fixed height and scroll */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="space-y-6">
              {messages.length === 0 && (
                <div className="text-center py-12">
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <Bot className="h-10 w-10 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    {filecontent
                      ? "Ready to help!"
                      : "Select a file to start chatting"}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto mb-6">
                    {filecontent
                      ? "I can help you understand this document, find specific information, and answer questions about the content."
                      : "Please go to the Files tab and select a document first."}
                  </p>

                  {filecontent && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Try asking:
                      </p>
                      <div className="flex flex-wrap gap-2 justify-center">
                        {suggestedQuestions
                          .slice(0, 3)
                          .map((question, index) => (
                            <Button
                              key={index}
                              variant="outline"
                              size="sm"
                              onClick={() => setInput(question)}
                              className="text-xs hover:bg-blue-50 dark:hover:bg-blue-950"
                            >
                              {question}
                            </Button>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`flex max-w-[85%] ${
                      message.role === "user" ? "flex-row-reverse" : "flex-row"
                    } items-start space-x-3`}
                  >
                    <div
                      className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${
                        message.role === "user"
                          ? "bg-gradient-to-br from-blue-600 to-indigo-600 ml-3"
                          : "bg-gradient-to-br from-gray-600 to-gray-700 dark:from-gray-700 dark:to-gray-800 mr-3"
                      }`}
                    >
                      {message.role === "user" ? (
                        <User className="h-5 w-5 text-white" />
                      ) : (
                        <Bot className="h-5 w-5 text-white" />
                      )}
                    </div>
                    <div
                      className={`rounded-2xl px-6 py-4 shadow-lg relative group ${
                        message.role === "user"
                          ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white"
                          : "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
                      }`}
                    >
                      {message.isTyping ? (
                        <div className="flex items-center space-x-2">
                          <div className="flex space-x-1">
                            <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
                            <div
                              className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"
                              style={{ animationDelay: "0.1s" }}
                            ></div>
                            <div
                              className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"
                              style={{ animationDelay: "0.2s" }}
                            ></div>
                          </div>
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            AI is thinking...
                          </span>
                        </div>
                      ) : (
                        <>
                          <p
                            className={`text-sm leading-relaxed whitespace-pre-wrap ${
                              message.role === "user"
                                ? "text-white"
                                : "text-gray-900 dark:text-white"
                            }`}
                          >
                            <MDEditor.Markdown
                              source={message.content}
                              style={{
                                whiteSpace: "normal",
                                backgroundColor: "transparent",
                                fontSize: "1rem",
                                opacity: 1,
                                color:
                                  message.role === "user" ? "white" : "inherit",
                              }}
                              components={{
                                ul: ({ children, ...props }) => (
                                  <ul
                                    style={{
                                      marginLeft: "20px",
                                      listStyleType: "disc",
                                    }}
                                    {...props}
                                  >
                                    {children}
                                  </ul>
                                ),
                                ol: ({ children, ...props }) => (
                                  <ol style={{ marginLeft: "20px" }} {...props}>
                                    {children}
                                  </ol>
                                ),
                                li: ({ children, ...props }) => (
                                  <li
                                    style={{ marginBottom: "4px" }}
                                    {...props}
                                  >
                                    {children}
                                  </li>
                                ),
                              }}
                              className="!bg-transparent"
                            />
                          </p>

                          {message.sources && message.sources.length > 0 && (
                            <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600">
                              <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">
                                Source:
                              </p>
                              <div className="flex flex-wrap gap-1">
                                {message.sources.map((source, index) => (
                                  <Badge
                                    key={index}
                                    variant="secondary"
                                    className="text-xs"
                                  >
                                    {source}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="flex items-center justify-between mt-3">
                            <p
                              className={`text-xs ${
                                message.role === "user"
                                  ? "text-blue-100"
                                  : "text-gray-500 dark:text-gray-400"
                              }`}
                            >
                              {message.timestamp.toLocaleTimeString()}
                            </p>

                            {message.role === "assistant" && (
                              <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => copyMessage(message.content)}
                                  className="h-6 w-6 p-0 hover:bg-gray-100 dark:hover:bg-gray-700"
                                >
                                  <Copy className="h-3 w-3" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 w-6 p-0 hover:bg-gray-100 dark:hover:bg-gray-700"
                                >
                                  <ThumbsUp className="h-3 w-3" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 w-6 p-0 hover:bg-gray-100 dark:hover:bg-gray-700"
                                >
                                  <ThumbsDown className="h-3 w-3" />
                                </Button>
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Input area fixed at bottom */}
          <div className="p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
            <div className="flex space-x-3">
              <div className="flex-1 relative">
                <Input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={
                    filecontent
                      ? "Ask me anything about your document..."
                      : "Please select a file first..."
                  }
                  disabled={loading || !filecontent}
                  className="h-12 pr-12 border-gray-300 dark:border-gray-600 focus:border-blue-500 dark:focus:border-blue-400 bg-white dark:bg-gray-900"
                />
                <div className="absolute right-3 top-3">
                  <Sparkles className="h-5 w-5 text-gray-400" />
                </div>
              </div>
              <Button
                onClick={sendMessage}
                disabled={loading || !input.trim() || !filecontent}
                className="h-12 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <Send className="h-5 w-5" />
              </Button>
            </div>

            {messages.length === 0 && filecontent && (
              <div className="mt-3 flex flex-wrap gap-2">
                {suggestedQuestions.slice(0, 2).map((question, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    onClick={() => setInput(question)}
                    className="text-xs hover:bg-blue-50 dark:hover:bg-blue-950"
                  >
                    {question}
                  </Button>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
