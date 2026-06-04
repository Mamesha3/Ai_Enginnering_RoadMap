"use client"

import { Plus, Send, Bot, Phone, Video, MoreVertical, Loader2, CopyIcon, CheckIcon, StretchVertical } from "lucide-react"
import { useState, useRef, useEffect } from "react"
import ReactMarkdown from "react-markdown"
import axios from "axios"

interface Message {
    id: number
    text: string
    sender: "user" | "bot" | string
    time: string
}

const initialMessages: Message[] = [
    { id: 1, text: "Hey! How can I help you today?", sender: "bot", time: "9:00 AM" },
    { id: 2, text: "I have a question about my project.", sender: "user", time: "9:01 AM" },
    { id: 3, text: "Sure, go ahead! I'm all ears.", sender: "bot", time: "9:01 AM" },
]

export default function ChatBoard() {
    const [messages, setMessages] = useState<Message[]>(initialMessages)
    const [input, setInput] = useState("")
    const [loading, setLoading] = useState<Boolean>(false)
    const bottomRef = useRef<HTMLDivElement>(null)
    const [uploaded, setUpload] = useState(false)
    const [type, setType] = useState<Boolean>(false)
    const [copied, setCopied] = useState(false)
    const [file, setFile] = useState<FileList | null>(null)
    const [chatType, setChatType] = useState(file? "with_rag" : "without_rag")
    console.log(file)
    

    const chat_url = "http://localhost:8000/chat/v1/ai"
    const chat_rag = "http://localhost:8000/ai/chat"
    const pdf_url = "http://localhost:8000/ai/ingest-pdf"
    const pdf_url2 = "http://localhost:8000/ai/upload-file"
    const chat_rag2 = "http://localhost:8000/ai/ask"

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [messages])

    const handleFileUpload = async () => {
        if (!file) return alert("please select file first")
        setLoading(true)
        setUpload(true)

        const formData = new FormData()
        Array.from(file).forEach(f => {
            formData.append("files", f)
        })
        
        try {
            const res = await axios.post(`${pdf_url2}`, formData);

            const data = res.data
            console.log(data)
            
        } catch (error) {
            console.log("pdf error: ", error)
        }finally{
            setLoading(false)
            setFile(null)
            setTimeout(() => {setUpload(false)}, 1300)
        }
    }

    const handleSend = async () => {
        const trimmed = input.trim()
        if (!trimmed) return
        setLoading(true)
        console.log(trimmed);

        const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        setMessages(prev => [...prev, { id: Date.now(), text: trimmed, sender: "user", time: now }])
        setInput("")

        try {
            const res = await fetch(`${chatType == "with_rag" ? chat_rag2 : chat_url}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({question: trimmed})
            })


            // 1. Create a unique identifier for this specific AI response bubble
            const botMessageId = Date.now();
            const replyTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

            // 2. Append ONE empty bot message bubble to the UI before the stream begins
            setMessages(prev => [...prev, { id: botMessageId, text: "", sender: "bot", time: replyTime }])


            // stream response
            const reader = res.body?.getReader();
            const decoder = new TextDecoder();
            while (true) {
                const { done, value } = await reader!.read();
                if (done) break;
                const chunk = decoder.decode(value);
                console.log(chunk);

                // 4. Update ONLY the message matching our unique botMessageId
                    setMessages(prev => 
                        prev.map(msg => 
                            msg.id === botMessageId 
                                ? { ...msg, text: msg.text + chunk } 
                                : msg
                        )
                    );           
            }

        } catch (error) {
            console.log("chat error: ", error)
        }finally{
            setLoading(false)
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") handleSend()
    }

    const filterBotM = messages.filter(message => message.sender == "bot")

    return (
        <div className="w-full relative flex flex-col h-screen bg-gray-900 overflow-hidden">
            {/* select options to change between chat without RAG and with RAG */}
            {type && <select
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                setChatType(e.target.value)
                setType(false)
            }}  
            name="rag options" defaultValue={chatType} className="absolute right-5 top-8 z-100 w-50 cursor-pointer bg-gray-100 text-gray-900 p-3 rounded-lg font-bold">
                <option value="with_rag">RAG</option>
                <option value="without_rag">no_RAG</option>
            </select>}

            {/* ── Fixed Top Header ── */}
            <header className="flex-none flex items-center justify-between px-4 py-3 bg-gray-800 border-b border-gray-700 shadow-lg z-10">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <div className="h-9 w-9 rounded-full bg-indigo-500 flex items-center justify-center">
                            <Bot className="h-5 w-5 text-white" />
                        </div>
                        {/* Online dot */}
                        <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-gray-800" />
                    </div>
                    <div>
                        <p className="text-white text-sm font-semibold leading-tight">AI Assistant</p>
                        <p className={`text-xs ${filterBotM.length > 3 ? "text-emerald-400" : "text-gray-400"}`}>{filterBotM.length > 3 ? "Online" : "Offline"}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 text-gray-400">
                    <h3>{chatType}</h3>
                    <button 
                    title="chat type option"
                    onClick={() => setType(!type)}
                    className="p-2 cursor-pointer rounded-lg hover:bg-gray-700 transition-colors">
                        <MoreVertical className="h-4 w-4" />
                    </button>
                </div>
            </header>

            {/* ── Scrollable Message Area ── */}
            <main className="flex-1 overflow-y-auto px-4 py-4 space-y-3 pb-24">
                {messages.map(msg => (
                    <div
                    key={msg.id}
                    className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                    >
                        <div className={`max-w-[100%] ${msg.sender === "user" ? "items-end" : "items-start"} flex flex-col gap-1`}>
                            <div
                                className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                                    msg.sender === "user"
                                        ? "bg-indigo-600 text-white rounded-br-sm max-w-[75%]"
                                        : "text-gray-100 rounded-bl-sm w-full" 
                                }`} 
                            >  {/* className={`max-w-[75%] ${msg.sender === "user" ? "items-end" : "items-start"} flex flex-col gap-1`} */}
                                {
                                    msg.sender === "bot" && msg.text 
                                    ? <ReactMarkdown
                                    components={{
                                        h1: ({children}) => <h1 className="text-2xl font-bold mb-2">{children}</h1>,
                                        h2: ({children}) => <h2 className="text-xl font-bold mb-2">{children}</h2>,
                                        h3: ({children}) => <h3 className="text-lg font-bold mb-2">{children}</h3>,
                                        span: ({children}) => <span className="text-base">{children}</span>,

                                        p: ({children}) => <p className="text-base mb-2">{children}</p>,
                                        strong: ({children}) => <strong className="font-bold">{children}</strong>,

                                        ul: ({children}) => <ul className="list-disc ml-5">{children}</ul>,
                                        ol: ({children}) => <ol className="list-decimal ml-5">{children}</ol>,
                                        li: ({children}) => <li className="ml-2">{children}</li>,

                                        code: ({children}) => (
                                            <div className="flex flex-col items-center relative mt-2">
                                                <code className="bg-gray-800 text-blue-600 font-bold p-2 py-10 h-auto rounded whitespace-pre-wrap break-words">{children}</code>
                                                {!copied ? <CopyIcon className="absolute right-2 top-2 cursor-pointer w-3 h-3" onClick={() => {
                                                      setCopied(true)
                                                      navigator.clipboard.writeText(children as string)
                                                      setTimeout(() => {setCopied(false)}, 1200)
                                                    }} /> : <CheckIcon className="absolute right-2 top-2 cursor-pointer w-3 h-3 text-green-500" />}
                                            </div>
                                        ),
                                        pre: ({children}) => <pre className="bg-gray-800 text-white p-2 rounded whitespace-pre-wrap break-words">{children}</pre>,
                                    }}
                                    >{msg.text}</ReactMarkdown> 
                                    : msg.text
                                }
                            </div>
                            <span className="text-gray-500 text-xs px-1">{msg.time}</span>
                        </div>
                    </div>
                ))}
                <div ref={bottomRef} />
            </main>

            {/* ── Fixed Bottom Input Bar ── */}
            <footer className=""> {/* flex-none flex items-center gap-2 px-3 py-3 bg-gray-800 border-t border-gray-700 z-10 */}

                {/* if file show file name */}
                {
                    file && !uploaded ? <ol> 
                      {file.length > 0 && <li className="text-blue-600 px-10 font-bold">{file.length > 1 ? "Files Are Selected" : "File Selected"}</li>}
                     
                    </ol>
                    :
                    uploaded ? <h2 
                     className="p-3 font-bold w-full text-green-500 capi talize"
                    >{uploaded ? "PDF Uploaded successfully" : null}
                    </h2>
                    :
                    null
                }


               <div className="flex-none flex items-center gap-2 px-3 py-3 bg-gray-800 border-t border-gray-700 z-10">
                {/* + Attachment button */}
                <div title="pdf Upload" className="cursor-pointer">
                    <input 
                    onChange={(e) => {
                       if(e.target.files && e.target.files.length > 0){
                          setFile(e.target.files)
                       }
                    }}
                    type="file" multiple accept=".pdf" name="pdfUpload" id="pdfUpload" className="hidden"/>
                    <label htmlFor="pdfUpload" className="cursor-pointer flex-none h-10 w-10 flex items-center justify-center rounded-full bg-gray-700 hover:bg-gray-600 text-gray-300 hover:text-white transition-colors">
                        <Plus className="h-5 w-5" />
                    </label>
                </div>

                {/* Text input */}
                <input
                    type="text"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type a message..."
                    className="flex-1 bg-gray-700 text-white text-sm placeholder-gray-400 rounded-full px-4 py-2.5 outline-none break-words focus:ring-2 focus:ring-indigo-500 transition-all"
                />

                {/* Send button */}
                <button
                    onClick={async () => {
                        if (input.trim() && file) {
                            await handleFileUpload().then(() => handleSend())
                        }
                        if(input.trim() && !file) handleSend()
                        if(file && !input.trim()) handleFileUpload()    
                    }}
                    // disabled={!input.trim() || !file}
                    className={`cursor-pointer flex-none h-10 w-10 flex items-center justify-center rounded-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-colors ${!input.trim() && !file && !loading ? "pointer-events-none opacity-35 cursor-not-allowed" : ""}`}
                >
                    
                    {loading ? <StretchVertical className="h-4 w-4"/> : <Send className="h-4 w-4" />}
                </button>
               </div> 

            </footer>
        </div>
    )
}
