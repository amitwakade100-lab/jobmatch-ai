import { useRef, useState } from "react";
import {
  AssistantRuntimeProvider,
  ComposerPrimitive,
  MessagePrimitive,
  ThreadPrimitive,
  useExternalStoreRuntime,
  type AppendMessage,
  type ThreadMessageLike,
} from "@assistant-ui/react";
import { Bot, SendHorizontal, Sparkles } from "lucide-react";
import type { Analysis } from "../lib/analyze";
import { coachReply } from "../lib/coach";

const WELCOME: ThreadMessageLike = {
  role: "assistant",
  content: [
    {
      type: "text",
      text: "Hi! I'm your local JobMatch coach. Run an analysis, then ask me about your gaps, score, resume keywords, interview prep, or cover letter. I run entirely in your browser — no API key, no data leaves this page.",
    },
  ],
};

function ChatMessage() {
  return (
    <MessagePrimitive.Root className="chat-row">
      <MessagePrimitive.If user>
        <div className="bubble bubble-user">
          <MessagePrimitive.Parts />
        </div>
      </MessagePrimitive.If>
      <MessagePrimitive.If assistant>
        <div className="bubble bubble-assistant">
          <MessagePrimitive.Parts />
        </div>
      </MessagePrimitive.If>
    </MessagePrimitive.Root>
  );
}

export default function CoachPanel({ analysis }: { analysis: Analysis | null }) {
  const [messages, setMessages] = useState<readonly ThreadMessageLike[]>([WELCOME]);
  const analysisRef = useRef(analysis);
  analysisRef.current = analysis;

  const runtime = useExternalStoreRuntime<ThreadMessageLike>({
    messages,
    setMessages,
    convertMessage: (m) => m,
    onNew: async (message: AppendMessage) => {
      const text =
        message.content[0]?.type === "text" ? message.content[0].text : "";
      setMessages((cur) => [
        ...cur,
        { role: "user", content: [{ type: "text", text }] },
      ]);
      await new Promise((r) => setTimeout(r, 450));
      setMessages((cur) => [
        ...cur,
        {
          role: "assistant",
          content: [{ type: "text", text: coachReply(text, analysisRef.current) }],
        },
      ]);
    },
  });

  return (
    <section className="card coach" aria-label="AI coach">
      <header className="card-head">
        <span className="icon-badge">
          <Bot size={18} aria-hidden />
        </span>
        <div>
          <h2>Career Coach</h2>
          <p>
            <Sparkles size={12} aria-hidden /> Local demo coach powered by{" "}
            <a href="https://github.com/assistant-ui/assistant-ui" target="_blank" rel="noreferrer">
              assistant-ui
            </a>{" "}
            — no API key needed.
          </p>
        </div>
      </header>
      <AssistantRuntimeProvider runtime={runtime}>
        <ThreadPrimitive.Root className="thread">
          <ThreadPrimitive.Viewport className="thread-viewport">
            <ThreadPrimitive.Messages>{() => <ChatMessage />}</ThreadPrimitive.Messages>
          </ThreadPrimitive.Viewport>
          <ComposerPrimitive.Root className="composer">
            <ComposerPrimitive.Input
              className="composer-input"
              placeholder="Ask about gaps, score, interview prep…"
              aria-label="Ask the coach"
              rows={1}
            />
            <ComposerPrimitive.Send className="composer-send" aria-label="Send message">
              <SendHorizontal size={18} aria-hidden />
            </ComposerPrimitive.Send>
          </ComposerPrimitive.Root>
        </ThreadPrimitive.Root>
      </AssistantRuntimeProvider>
      <div className="coach-hints">
        {["What are my gaps?", "Should I apply?", "Interview prep", "Cover letter tips"].map(
          (hint) => (
            <span key={hint} className="hint-chip">
              {hint}
            </span>
          ),
        )}
      </div>
    </section>
  );
}
