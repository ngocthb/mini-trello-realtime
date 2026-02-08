"use client";

import { useState, useEffect } from "react";
import { X, Calendar } from "lucide-react";
import { colorsTask } from "../../utils/helpers";

export default function EditTaskModal({ isOpen, onClose, onUpdateTask, task, boardMembers = [] }) {
    const [title, setTitle] = useState("");
    const [subtitle, setSubtitle] = useState("");
    const [color, setColor] = useState("bg-blue-100");
    const [date, setDate] = useState("");

    useEffect(() => {
        if (task) {
            setTitle(task.name || "");
            setSubtitle(task.description || "");
            setColor(task.color || "bg-blue-100");
            setDate(task.expiredAt || "");
        }
    }, [task]);


    const handleSubmit = (e) => {
        e.preventDefault();
        if (!title.trim()) return;

        onUpdateTask(task.id, {
            name: title.trim(),
            description: subtitle.trim(),
            color: color,
            expiredAt: date || null,
        });

        onClose();
    };

    if (!isOpen || !task) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col">
                <div className="flex items-center justify-between p-6 border-b">
                    <h2 className="text-2xl font-bold text-gray-900">Edit Task</h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
                    <div className="p-6 space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Task Title *
                                </label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="e.g., Design landing page"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                                    required
                                />
                            </div>
                            <div>
                                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                                    <Calendar size={16} />
                                    Expired Date (Optional)
                                </label>
                                <input
                                    type="datetime-local"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Description (Optional)
                            </label>
                            <textarea
                                value={subtitle}
                                onChange={(e) => setSubtitle(e.target.value)}
                                placeholder="Brief description"
                                rows={3}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition resize-none"
                            />
                        </div>



                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-3">
                                Card Color
                            </label>
                            <div className="grid grid-cols-5 gap-3">
                                {colorsTask.map((colorOption) => (
                                    <button
                                        key={colorOption.key}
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
                    </div>

                    <div className="p-6 border-t bg-gray-50">
                        <div className="flex gap-3">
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
                                Update Task
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}
