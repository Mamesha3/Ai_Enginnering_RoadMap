"use client"

import { useState, useEffect } from "react";
import { createTodo, getTodos, deleteTodo } from "@/lib/api"
import { CircleStop, Loader2, X, Plus, Sparkles, MessageSquare, Trash2 } from "lucide-react"
import ReactMarkdown from "react-markdown"
import { useRouter } from "next/navigation";

export default function Home() {
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showAiReview, setShowAiReview] = useState<Boolean>(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [aiReview, setAiReview] = useState("");
  const [todos, setTodos] = useState<{id: string, title: string, description: string}[]>([]);
  const [activeTodo, setActiveTodo] = useState<{id: string, title: string, description: string} | null>(null);

  const router = useRouter()

  useEffect(() => {
    const fetchTodos = async () => {
      const todos = await getTodos();
      setTodos(todos);
    };
    fetchTodos();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (!title || !description) {
        alert("Title and description are required");
        return
      }
      createTodo({ title, description });
      getTodos();
    } catch (error) {
      console.error("Error submitting form:", error);
    } finally {
      setLoading(false);
      setShowForm(false);
    }
  }

  const handleAiReview = async (todo: {title: string, description: string}) => {
    setShowAiReview(true);
    setLoading(true)

    if (!todo.title || !todo.description) return

    try {
      const res = await fetch("http://localhost:8000/todo/v1/ask/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(todo),
      });

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader!.read();
        if (done) break;
        const chunk = decoder.decode(value);
        setAiReview(prev => prev + chunk);
      }
    } catch (error) {
      console.log("Error reviewing todo:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600&family=Geist+Mono:wght@400;500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Geist', sans-serif; background: #080808; color: #e4e4e7; }

        .app-shell {
          min-height: 100vh;
          background: #080808;
          background-image: radial-gradient(ellipse 80% 40% at 50% -10%, rgba(59,130,246,0.07), transparent);
        }
        .topbar {
          border-bottom: 1px solid #18181b;
          padding: 0 2rem;
          height: 56px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: sticky;
          top: 0;
          background: rgba(8,8,8,0.9);
          backdrop-filter: blur(16px);
          z-index: 10;
        }
        .topbar-brand { font-size: 15px; font-weight: 500; color: #e4e4e7; letter-spacing: -0.3px; }
        .topbar-brand span { color: #3b82f6; }
        .topbar-actions { display: flex; align-items: center; gap: 8px; }

        .btn-ghost {
          display: flex; align-items: center; gap: 6px;
          padding: 6px 12px; border-radius: 8px;
          border: 1px solid #27272a; background: transparent;
          color: #71717a; font-size: 13px; font-family: 'Geist', sans-serif;
          cursor: pointer; transition: all 0.15s;
        }
        .btn-ghost:hover { background: #18181b; color: #e4e4e7; border-color: #3f3f46; }

        .btn-primary {
          display: flex; align-items: center; gap: 6px;
          padding: 7px 14px; border-radius: 8px;
          border: 1px solid #2563eb; background: #1d4ed8;
          color: #fff; font-size: 13px; font-weight: 500; font-family: 'Geist', sans-serif;
          cursor: pointer; transition: all 0.15s;
        }
        .btn-primary:hover { background: #2563eb; }
        .btn-primary:active { transform: scale(0.98); }
        .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }

        .main { max-width: 1100px; margin: 0 auto; padding: 3rem 2rem; }

        .page-header { margin-bottom: 2.5rem; }
        .page-title { font-size: 26px; font-weight: 500; letter-spacing: -0.5px; color: #f4f4f5; }
        .page-subtitle { font-size: 14px; color: #52525b; margin-top: 4px; }
        .stat-row { display: flex; gap: 10px; margin-top: 1.25rem; }
        .stat-pill {
          display: flex; align-items: center; gap: 6px;
          padding: 4px 12px; border-radius: 20px;
          border: 1px solid #27272a; background: #111113;
          font-size: 12px; color: #71717a;
        }
        .dot { width: 6px; height: 6px; border-radius: 50%; }
        .dot-blue { background: #3b82f6; }
        .dot-green { background: #22c55e; }

        .form-card {
          background: #111113; border: 1px solid #27272a; border-radius: 14px;
          padding: 1.5rem; margin-bottom: 2rem;
          animation: slideDown 0.18s ease;
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .form-card-title { font-size: 13px; font-weight: 500; color: #71717a; margin-bottom: 1rem; text-transform: uppercase; letter-spacing: 0.5px; }
        .field { display: flex; flex-direction: column; gap: 5px; margin-bottom: 12px; }
        .field label { font-size: 11px; color: #52525b; font-weight: 500; letter-spacing: 0.6px; text-transform: uppercase; }
        .field input, .field textarea {
          background: #0d0d0f; border: 1px solid #27272a; border-radius: 8px;
          padding: 9px 12px; color: #e4e4e7; font-size: 14px; font-family: 'Geist', sans-serif;
          outline: none; resize: none; transition: border-color 0.15s;
        }
        .field input:focus, .field textarea:focus { border-color: #3b82f6; }
        .field input::placeholder, .field textarea::placeholder { color: #3f3f46; }
        .form-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 6px; }

        .section-label { font-size: 11px; font-weight: 500; color: #3f3f46; letter-spacing: 0.8px; text-transform: uppercase; margin-bottom: 1rem; }

        .empty { text-align: center; padding: 5rem 2rem; }
        .empty-title { font-size: 15px; font-weight: 500; color: #27272a; margin-bottom: 6px; }
        .empty-sub { font-size: 13px; color: #27272a; }

        .todo-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 12px;
        }

        .todo-card {
          background: #111113; border: 1px solid #1c1c1f; border-radius: 14px;
          padding: 1.25rem; display: flex; flex-direction: column; gap: 8px;
          transition: border-color 0.2s, transform 0.15s;
          position: relative; overflow: hidden;
        }
        .todo-card:hover { border-color: #2e2e33; transform: translateY(-1px); }
        .todo-card::after {
          content: ''; position: absolute; inset: 0;
          background: radial-gradient(circle at top left, rgba(59,130,246,0.04), transparent 60%);
          pointer-events: none;
        }
        .card-num { font-size: 11px; font-family: 'Geist Mono', monospace; color: #3f3f46; }
        .card-title { font-size: 15px; font-weight: 500; color: #f4f4f5; letter-spacing: -0.2px; line-height: 1.4; }
        .card-desc { font-size: 13px; color: #52525b; line-height: 1.65; flex: 1; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
        .card-footer { display: flex; align-items: center; justify-content: space-between; padding-top: 10px; border-top: 1px solid #1a1a1e; margin-top: 4px; }

        .btn-ai {
          display: flex; align-items: center; gap: 5px;
          padding: 5px 10px; border-radius: 6px;
          border: 1px solid rgba(59,130,246,0.2); background: rgba(59,130,246,0.07);
          color: #60a5fa; font-size: 12px; font-weight: 500; font-family: 'Geist', sans-serif;
          cursor: pointer; transition: all 0.15s;
        }
        .btn-ai:hover { background: rgba(59,130,246,0.14); border-color: rgba(59,130,246,0.4); }

        .btn-delete {
          display: flex; align-items: center; padding: 5px; border-radius: 6px;
          border: none; background: transparent; color: #3f3f46;
          cursor: pointer; transition: all 0.15s;
        }
        .btn-delete:hover { background: rgba(239,68,68,0.1); color: #f87171; }

        /* modal */
        .modal-backdrop {
          position: fixed; inset: 0; z-index: 50;
          background: rgba(0,0,0,0.8); backdrop-filter: blur(6px);
          display: flex; align-items: center; justify-content: center; padding: 2rem;
          animation: bfadeIn 0.15s ease;
        }
        @keyframes bfadeIn { from { opacity: 0; } to { opacity: 1; } }

        .modal {
          background: #0d0d10; border: 1px solid #27272a; border-radius: 18px;
          width: 100%; max-width: 680px; max-height: 86vh;
          display: flex; flex-direction: column;
          animation: modalUp 0.2s ease; overflow: hidden;
        }
        @keyframes modalUp {
          from { opacity: 0; transform: translateY(12px) scale(0.98); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }

        .modal-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 1.25rem 1.5rem; border-bottom: 1px solid #18181b; flex-shrink: 0;
        }
        .modal-header-left { display: flex; align-items: center; gap: 10px; }
        .ai-icon-wrap {
          width: 34px; height: 34px; border-radius: 9px;
          background: rgba(59,130,246,0.12); border: 1px solid rgba(59,130,246,0.25);
          display: flex; align-items: center; justify-content: center;
        }
        .modal-title { font-size: 15px; font-weight: 500; color: #f4f4f5; }
        .modal-subtitle { font-size: 12px; color: #52525b; margin-top: 1px; }

        .btn-close {
          display: flex; align-items: center; padding: 5px; border-radius: 6px;
          border: none; background: transparent; color: #52525b;
          cursor: pointer; transition: all 0.15s;
        }
        .btn-close:hover { background: #18181b; color: #e4e4e7; }

        .modal-body { flex: 1; overflow-y: auto; padding: 1.5rem; scrollbar-width: thin; scrollbar-color: #27272a transparent; }

        .analyzing { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #52525b; margin-bottom: 1.25rem; }
        .pulse-dot { width: 6px; height: 6px; border-radius: 50%; background: #3b82f6; animation: pulse 1.2s ease infinite; }
        @keyframes pulse { 0%,100% { opacity:1; transform:scale(1); } 50% { opacity:0.4; transform:scale(0.75); } }

        .modal-footer {
          padding: 1rem 1.5rem; border-top: 1px solid #18181b;
          display: flex; justify-content: flex-end; flex-shrink: 0;
        }
        .btn-stop {
          display: flex; align-items: center; gap: 6px;
          padding: 7px 14px; border-radius: 8px;
          border: 1px solid #27272a; background: #18181b;
          color: #71717a; font-size: 13px; font-family: 'Geist', sans-serif;
          cursor: pointer; transition: all 0.15s;
        }
        .btn-stop:hover { color: #e4e4e7; border-color: #3f3f46; }

        .md-body h1 { font-size: 20px; font-weight: 500; color: #f4f4f5; margin: 0 0 12px; letter-spacing: -0.3px; }
        .md-body h2 { font-size: 17px; font-weight: 500; color: #e4e4e7; margin: 20px 0 8px; letter-spacing: -0.2px; }
        .md-body h3 { font-size: 15px; font-weight: 500; color: #a1a1aa; margin: 16px 0 6px; }
        .md-body p  { font-size: 14px; color: #a1a1aa; line-height: 1.75; margin: 0 0 10px; }
        .md-body strong { color: #e4e4e7; font-weight: 500; }
        .md-body ul, .md-body ol { padding-left: 1.25rem; margin: 0 0 10px; }
        .md-body li { font-size: 14px; color: #a1a1aa; line-height: 1.75; margin-bottom: 4px; }
        .md-body code { background: #1a1a1e; color: #93c5fd; padding: 2px 6px; border-radius: 4px; font-size: 12px; font-family: 'Geist Mono', monospace; }
        .md-body pre  { background: #0a0a0c; border: 1px solid #27272a; border-radius: 8px; padding: 1rem; overflow-x: auto; margin: 0 0 12px; }
        .md-body pre code { background: none; padding: 0; color: #a5b4fc; font-size: 13px; }

        .animate-spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>

      <div className="app-shell">
        <nav className="topbar">
          <span className="topbar-brand">todo<span>.</span>ai</span>
          <div className="topbar-actions">
            <button className="btn-ghost" onClick={() => router.push("/chat")}>
              <MessageSquare size={13} />
              Chat with AI
            </button>
            <button className="btn-primary" onClick={() => setShowForm(s => !s)}>
              <Plus size={13} />
              New todo
            </button>
          </div>
        </nav>

        <main className="main">
          <div className="page-header">
            <h1 className="page-title">My todos</h1>
            <p className="page-subtitle">Track tasks and get AI-powered insights.</p>
            <div className="stat-row">
              <div className="stat-pill">
                <span className="dot dot-blue" />
                {todos.length} tasks
              </div>
              <div className="stat-pill">
                <span className="dot dot-green" />
                AI ready
              </div>
            </div>
          </div>

          {showForm && (
            <div className="form-card">
              <p className="form-card-title">New task</p>
              <form onSubmit={handleSubmit}>
                <div className="field">
                  <label>Title</label>
                  <input
                    type="text"
                    placeholder="What needs to be done?"
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>Description</label>
                  <textarea
                    rows={3}
                    placeholder="Add more context…"
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
                <div className="form-actions">
                  <button type="button" className="btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
                  <button type="submit" className="btn-primary" disabled={loading}>
                    {loading
                      ? <Loader2 size={13} style={{animation: 'spin 1s linear infinite'}} />
                      : <Plus size={13} />}
                    {loading ? "Adding…" : "Add task"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {todos.length === 0 && !showForm && (
            <div className="empty">
              <p className="empty-title">No tasks yet</p>
              <p className="empty-sub">Click "New todo" above to get started.</p>
            </div>
          )}

          {todos.length > 0 && (
            <>
              <p className="section-label">{todos.length} task{todos.length !== 1 ? 's' : ''}</p>
              <div className="todo-grid">
                {todos.map((todo, i) => (
                  <div key={todo.id} className="todo-card">
                    <span className="card-num">#{String(i + 1).padStart(2, '0')}</span>
                    <p className="card-title">{todo.title}</p>
                    <p className="card-desc">{todo.description}</p>
                    <div className="card-footer">
                      <button
                        className="btn-ai"
                        onClick={() => {
                          setActiveTodo(todo);
                          setAiReview("");
                          if (!aiReview) handleAiReview(todo);
                        }}
                      >
                        <Sparkles size={11} />
                        AI review
                      </button>
                      <button className="btn-delete" onClick={() => deleteTodo(todo.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </main>
      </div>

      {showAiReview && (
        <div
          className="modal-backdrop"
          onClick={(e) => { if (e.target === e.currentTarget) { setShowAiReview(false); setAiReview(""); } }}
        >
          <div className="modal">
            <div className="modal-header">
              <div className="modal-header-left">
                <div className="ai-icon-wrap">
                  <Sparkles size={15} color="#60a5fa" />
                </div>
                <div>
                  <p className="modal-title">AI Review</p>
                  {activeTodo && <p className="modal-subtitle">{activeTodo.title}</p>}
                </div>
              </div>
              <button className="btn-close" onClick={() => { setShowAiReview(false); setAiReview(""); }}>
                <X size={16} />
              </button>
            </div>

            <div className="modal-body">
              {loading && (
                <div className="analyzing">
                  <span className="pulse-dot" />
                  Analyzing your task…
                </div>
              )}
              <div className="md-body">
                <ReactMarkdown
                  components={{
                    h1: ({children}) => <h1>{children}</h1>,
                    h2: ({children}) => <h2>{children}</h2>,
                    h3: ({children}) => <h3>{children}</h3>,
                    
                    p: ({children}) => <p>{children}</p>,
                    strong: ({children}) => <strong>{children}</strong>,

                    ul: ({children}) => <ul>{children}</ul>,
                    ol: ({children}) => <ol>{children}</ol>,
                    li: ({children}) => <li>{children}</li>,

                    code: ({children}) => <code>{children}</code>,
                    pre: ({children}) => <pre>{children}</pre>,
                  }}
                >
                  {aiReview}
                </ReactMarkdown>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-stop">
                {loading
                  ? <Loader2 size={13} style={{animation: 'spin 1s linear infinite'}} />
                  : <CircleStop size={13} />}
                {loading ? "Generating…" : "Done"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}