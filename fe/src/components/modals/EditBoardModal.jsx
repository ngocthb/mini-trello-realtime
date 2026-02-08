"use client";

import { useState, useEffect } from "react";
import { X, Folder, Lock, Globe } from "lucide-react";
import { colors } from "../../utils/helpers";


export default function EditBoardModal({ isOpen, onClose, onUpdateBoard, board }) {
    const [boardName, setBoardName] = useState("");
    const [boardDescription, setBoardDescription] = useState("");
    const [boardColor, setBoardColor] = useState("blue");
    const [isPrivate, setIsPrivate] = useState(false);


    useEffect(() => {
        if (board) {
            setBoardName(board.name || "");
            setBoardDescription(board.description || "");
            setBoardColor(board.color || "blue");
            setIsPrivate(board.isPrivate || false);
        }
    }, [board]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!boardName.trim()) return;

        onUpdateBoard(board.id, {
            name: boardName,
            description: boardDescription,
            color: boardColor,
            isPrivate
        });

        onClose();
    };

    if (!isOpen || !board) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">

                <div className="flex items-center justify-between p-6 border-b">
                    <h2 className="text-2xl font-bold text-gray-900">Edit Board</h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>


                <form onSubmit={handleSubmit} className="p-6 space-y-6">

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Board Name *
                        </label>
                        <input
                            type="text"
                            value={boardName}
                            onChange={(e) => setBoardName(e.target.value)}
                            placeholder="e.g., Marketing Campaign Q1"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                            required
                        />
                    </div>


                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Description (Optional)
                        </label>
                        <textarea
                            value={boardDescription}
                            onChange={(e) => setBoardDescription(e.target.value)}
                            placeholder="What is this board about?"
                            rows={3}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition resize-none"
                        />
                    </div>


                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                            Choose Color
                        </label>
                        <div className="grid grid-cols-5 gap-3">
                            {colors.map((color) => (
                                <button
                                    key={color.key}
                                    type="button"
                                    onClick={() => setBoardColor(color.key)}
                                    className={`w-12 h-12 rounded-lg ${color.class} transition-all ${boardColor === color.key
                                        ? "ring-4 ring-offset-2 ring-gray-400 scale-110"
                                        : "hover:scale-105"
                                        }`}
                                />
                            ))}
                        </div>
                    </div>


                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                            Privacy
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => setIsPrivate(false)}
                                className={`flex items-center gap-3 p-4 border-2 rounded-lg transition-all ${!isPrivate
                                    ? "border-primary-500 bg-primary-50"
                                    : "border-gray-200 hover:border-gray-300"
                                    }`}
                            >
                                <Globe className={`w-5 h-5 ${!isPrivate ? "text-primary-600" : "text-gray-400"}`} />
                                <div className="text-left">
                                    <div className={`font-semibold text-sm ${!isPrivate ? "text-primary-900" : "text-gray-700"}`}>
                                        Public
                                    </div>
                                    <div className="text-xs text-gray-500">Anyone can view</div>
                                </div>
                            </button>

                            <button
                                type="button"
                                onClick={() => setIsPrivate(true)}
                                className={`flex items-center gap-3 p-4 border-2 rounded-lg transition-all ${isPrivate
                                    ? "border-primary-500 bg-primary-50"
                                    : "border-gray-200 hover:border-gray-300"
                                    }`}
                            >
                                <Lock className={`w-5 h-5 ${isPrivate ? "text-primary-600" : "text-gray-400"}`} />
                                <div className="text-left">
                                    <div className={`font-semibold text-sm ${isPrivate ? "text-primary-900" : "text-gray-700"}`}>
                                        Private
                                    </div>
                                    <div className="text-xs text-gray-500">Only you</div>
                                </div>
                            </button>
                        </div>
                    </div>


                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-6 py-3 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={!boardName.trim()}
                            className="flex-1 px-6 py-3 bg-primary-800 text-white rounded-lg font-semibold hover:bg-primary-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Update Board
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
