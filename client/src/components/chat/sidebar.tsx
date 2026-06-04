"use client"

import { HomeIcon, Menu as MenuIcon, X as CloseIcon, Plus } from "lucide-react";
import { useState } from "react";

export default function Sidebar() {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            {/* Hamburger button — only visible on mobile when sidebar is closed */}
            <button
                className="fixed left-4 top-4 z-50 md:hidden bg-gray-700 p-2 rounded-lg"
                onClick={() => setIsOpen(true)}
            >
                <MenuIcon className="h-6 w-6 text-white" />
            </button>

            {/* Backdrop — mobile only, shown when sidebar is open */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/50 md:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Sidebar */}
            <div
                className={`
                    fixed top-0 left-0 z-50 h-screen w-64 bg-gray-800 text-white p-4 shadow-2xl
                    transition-transform duration-300
                    ${isOpen ? "translate-x-0" : "-translate-x-full"}
                    md:relative md:translate-x-0 md:block
                `}
            >
                {/* Close button — mobile only */}
                <button
                    className="absolute right-4 top-4 md:hidden"
                    onClick={() => setIsOpen(false)}
                >
                    <CloseIcon className="h-6 w-6 text-white" />
                </button>

                <aside className="flex flex-col gap-4 justify-start font-bold mt-2">
                    <h1 className="text-2xl mb-4">Menu</h1>

                    <button className="flex items-center cursor-pointer bg-gray-700 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors">
                        <Plus className="h-4 w-4 mr-2 shrink-0" />
                        New Chat
                    </button>

                    <div className="flex flex-col gap-3">
                        <button className="flex cursor-pointer bg-gray-700 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-all duration-75">
                            chat 1
                        </button>
                        <button className="flex cursor-pointer bg-gray-700 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-all duration-75">
                            chat 2
                        </button>
                        <button className="flex cursor-pointer bg-gray-700 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-all duration-75">
                            chat 3
                        </button>

                    </div>
                    
                </aside>
            </div>
        </>
    );
}
