"use client"

import ChatBoard from "@/components/chat/chatBoard"
import Sidebar from "@/components/chat/sidebar"

function Chat() {
    return (
        <div className="flex h-screen bg-gray-900 text-white">
            {/* <Sidebar /> */}

            {/* Main content */}
            <main className="flex-1 flex items-center justify-center pl-0 md:pl-0">
                <ChatBoard />
            </main>
        </div>
    )
}

export default Chat
