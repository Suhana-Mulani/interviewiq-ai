import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import styled from "styled-components";
import { FiArrowUp, FiMessageCircle, FiRefreshCw, FiUser } from "react-icons/fi";
import { useAuth } from "../context/AuthContext.jsx";
import api, { getErrorMessage } from "../services/api.js";
import { Button, Card, ErrorBanner, Eyebrow, Page, PageHeader, Subtitle, TextArea, Title } from "../components/ui.jsx";
import TypingIndicator from "../components/TypingIndicator.jsx";

const Chat = styled(Card)`padding:0;overflow:hidden;display:flex;flex-direction:column;min-height:min(67vh,680px);`;
const ChatHeader = styled.div`padding:14px 18px;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:10px;background:var(--sidebar)`;
const ChatIcon = styled.span`height:34px;width:34px;border-radius:11px;background:#8B7CFF1F;color:var(--primary);display:grid;place-items:center`;
const ChatTitle = styled.div`strong{display:block;font-size:11px}small{display:block;margin-top:3px;color:var(--secondary-text);font-size:9px}`;
const Scroll = styled.div`flex:1;overflow:auto;padding:17px;display:grid;align-content:start;gap:12px;`;
const MessageRow = styled.div`display:flex;gap:8px;align-items:flex-start;justify-content:${({ $user }) => ($user ? "flex-end" : "flex-start")};`;
const Bubble = styled.div`max-width:min(78%,620px);padding:11px 13px;border-radius:11px;color:var(--text);background:${({ $user }) => ($user ? "#51478F" : "var(--elevated)")};border:1px solid ${({ $user }) => ($user ? "#8B7CFF40" : "var(--border)")};white-space:pre-wrap;font-size:11px;line-height:1.65;`;
const MessageAvatar = styled.span`height:25px;width:25px;flex:none;border-radius:9px;background:#8B7CFF1F;color:var(--primary);display:grid;place-items:center;font-size:11px;`;
const Composer = styled.form`padding:13px;border-top:1px solid var(--border);display:flex;align-items:flex-end;gap:9px;background:var(--sidebar);textarea{min-height:44px;max-height:150px;flex:1}`;
const Prompts = styled.div`display:flex;gap:7px;flex-wrap:wrap;margin:0 0 2px`;
const Prompt = styled.button`padding:7px 9px;border:1px solid var(--border);border-radius:99px;background:var(--elevated);color:var(--secondary-text);font-size:9px;text-align:left;&:hover{border-color:#8B7CFF70;color:var(--text)}`;
const PromptGroup = styled.div`padding:0 16px 12px;`;
const Greeting = styled.div`max-width:510px;margin:auto;text-align:center;padding:30px 12px;color:var(--secondary-text);h2{font-size:17px;color:var(--text);margin:12px 0 7px}p{font-size:10px;line-height:1.6;margin:0}`;
const GreetingIcon = styled(ChatIcon)`margin:auto;`;
const AnimatedMessage = motion.create(MessageRow);
const AnimatedPrompt = motion.create(Prompt);

const suggestions = [
  "What should I focus on for my target role?",
  "How can I make my interview answers clearer?",
  "Help me practice the STAR method.",
];

export default function MentorPage() {
  const { user } = useAuth();
  const reduceMotion = useReducedMotion();
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState("");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const scrollRef = useRef(null);

  useEffect(() => {
    let active = true;
    api.get("/mentor/history")
      .then((response) => {
        if (!active) return;
        const conversation = response.data.data.conversation;
        if (conversation) {
          setConversationId(conversation._id);
          setMessages(conversation.messages || []);
        }
      })
      .catch((requestError) => { if (active) setError(getErrorMessage(requestError)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: reduceMotion ? "auto" : "smooth" });
  }, [messages, sending, reduceMotion]);

  async function sendMessage(event) {
    event.preventDefault();
    const message = input.trim();
    if (!message || sending) return;
    const previous = messages;
    setError("");
    setMessages((current) => [...current, { _id: `pending-${Date.now()}`, role: "user", content: message }]);
    setInput("");
    setSending(true);
    try {
      const response = await api.post("/mentor/chat", { message, ...(conversationId ? { conversationId } : {}) });
      setConversationId(response.data.data.conversation._id);
      setMessages(response.data.data.conversation.messages);
    } catch (requestError) {
      setMessages(previous);
      setInput(message);
      setError(getErrorMessage(requestError));
    } finally {
      setSending(false);
    }
  }

  return (
    <Page>
      <PageHeader><div><Eyebrow>PERSONALIZED CAREER GUIDANCE</Eyebrow><Title>AI career mentor</Title><Subtitle>Ask for role-specific practice, feedback on your approach, or a clear next step. Responses use your profile and saved resume context when available.</Subtitle></div></PageHeader>
      {error && <ErrorBanner role="alert">{error}</ErrorBanner>}
      <Chat>
        <ChatHeader><ChatIcon><FiMessageCircle /></ChatIcon><ChatTitle><strong>Your InterviewIQ mentor</strong><small>Career prep · {user.targetRole || "Target role not set"}</small></ChatTitle></ChatHeader>
        <Scroll ref={scrollRef} aria-live="polite">
          {!messages.length && !loading && <Greeting><GreetingIcon><FiMessageCircle /></GreetingIcon><h2>What would you like to work on?</h2><p>Your profile and interview progress help make guidance more relevant. Start with one question and we’ll take it from there.</p></Greeting>}
          {messages.map((message, index) => {
            const isUser = message.role === "user";
            return <AnimatedMessage
              key={message._id || `${message.role}-${index}`}
              $user={isUser}
              initial={reduceMotion ? false : { opacity: 0, y: 7 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.18, ease: "easeOut" }}
              layout={!reduceMotion}
            >
              {!isUser && <MessageAvatar><FiMessageCircle /></MessageAvatar>}
              <Bubble $user={isUser}>{message.content}</Bubble>
              {isUser && <MessageAvatar $user><FiUser /></MessageAvatar>}
            </AnimatedMessage>;
          })}
          <AnimatePresence>{sending && <motion.div key="typing" initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><TypingIndicator name="InterviewIQ Mentor" initial={user.name} typing /></motion.div>}</AnimatePresence>
        </Scroll>
        {!messages.length && !loading && <PromptGroup><Prompts>{suggestions.map((prompt) => <AnimatedPrompt key={prompt} type="button" whileHover={reduceMotion ? undefined : { y: -2 }} whileTap={reduceMotion ? undefined : { scale: 0.98 }} onClick={() => setInput(prompt)}>{prompt}</AnimatedPrompt>)}</Prompts></PromptGroup>}
        <Composer onSubmit={sendMessage}>
          <TextArea aria-label="Message your career mentor" placeholder="Ask your mentor…" value={input} maxLength={4000} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); event.currentTarget.form.requestSubmit(); } }} />
          <Button type="submit" aria-label="Send message" disabled={sending || !input.trim()}>{sending ? <FiRefreshCw /> : <FiArrowUp />}</Button>
        </Composer>
      </Chat>
    </Page>
  );
}
