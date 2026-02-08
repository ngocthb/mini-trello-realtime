"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { colors, getKeyByClass } from "../../utils/helpers";

export default function EditCardModal({ isOpen, onClose, onUpdateCard, card }) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [selectedColor, setSelectedColor] = useState("");


    useEffect(() => {
        if (card) {
            setTitle(card.name || "");
            setDescription(card.description || "");
            setSelectedColor(getKeyByClass(card.color) || "");
        }
    }, [card]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!title.trim()) return;

        onUpdateCard(card.id, {
            name: title.trim(),
            description: description.trim(),
            color: selectedColor,
        });

        onClose();
    };

    if (!isOpen || !card) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                <div className="flex items-center justify-between p-6 border-b">
                    <h2 className="text-2xl font-bold text-gray-900">Edit Card</h2>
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
                            Card Name *
                        </label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g., Todo List, In Progress"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Description (Optional)
                        </label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="What is this card about?"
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
                                    onClick={() => setSelectedColor(color.key)}
                                    className={`w-12 h-12 rounded-lg ${color.class} transition-all ${selectedColor === color.key
                                        ? "ring-4 ring-offset-2 ring-gray-400 scale-110"
                                        : "hover:scale-105"
                                        }`}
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
                            Update Card
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
