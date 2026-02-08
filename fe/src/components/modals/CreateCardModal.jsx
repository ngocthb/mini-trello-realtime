"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { colors } from "../../utils/helpers";

export default function CreateCardModal({ isOpen, onClose, onCreateCard }) {
    const [title, setTitle] = useState("");
    const [color, setColor] = useState("blue");
    const [description, setDescription] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!title.trim()) return;

        onCreateCard({
            title: title.trim(),
            color: color,
            description: description.trim()
        });


        setTitle("");
        setDescription("");
        setColor("blue");
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                <div className="flex items-center justify-between p-6 border-b">
                    <h2 className="text-2xl font-bold text-gray-900">Create New Card</h2>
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
                            Card Title *
                        </label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g., Backlog, Testing, Completed"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Card Description
                        </label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Optional description for the card"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition resize-none"
                            rows={3}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                            Card Color
                        </label>
                        <div className="grid grid-cols-5 gap-3">
                            {colors.map((colorOption, index) => (
                                <button
                                    key={index}
                                    type="button"
                                    onClick={() => setColor(colorOption.key)}
                                    className={`h-12 rounded-lg ${colorOption.class} transition-all ${color === colorOption.key
                                        ? "ring-4 ring-offset-2 ring-gray-400 scale-105"
                                        : "hover:scale-105"
                                        }`}
                                    title={colorOption.key}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="flex-1 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium"
                        >
                            Create Card
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
