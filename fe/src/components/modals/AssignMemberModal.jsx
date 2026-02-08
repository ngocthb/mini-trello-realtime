"use client";

import { useState, useEffect } from "react";
import { X, UserPlus } from "lucide-react";

export default function AssignMemberModal({ isOpen, onClose, onUpdateMembers, task, boardMembers = [] }) {
    const [members, setMembers] = useState([]);

    useEffect(() => {
        if (task) {
            setMembers(task.members || []);
        }
    }, [task]);

    const handleAddMember = (memberId) => {
        const member = boardMembers.find(m => m.id === memberId);
        if (member && !members.some(m => m.id === memberId)) {
            setMembers([...members, member]);
        }
    };

    const handleRemoveMember = (memberId) => {
        setMembers(members.filter(m => m.id !== memberId));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onUpdateMembers(task.id, members);
        onClose();
    };

    if (!isOpen || !task) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                <div className="flex items-center justify-between p-6 border-b">
                    <div className="flex items-center gap-2">
                        <UserPlus className="w-5 h-5 text-primary-600" />
                        <h2 className="text-xl font-bold text-gray-900">Assign Members</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="p-6 space-y-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Task: <span className="font-normal text-gray-600">{task.name}</span>
                            </label>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Add Member
                            </label>
                            <select
                                onChange={(e) => {
                                    if (e.target.value) {
                                        handleAddMember(e.target.value);
                                        e.target.value = "";
                                    }
                                }}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition text-sm"
                            >
                                <option value="">Select a member to add...</option>
                                {boardMembers
                                    .filter(member => !members.some(m => m.id === member.id))
                                    .map((member) => (
                                        <option key={member.id} value={member.id}>
                                            {member.email}
                                        </option>
                                    ))}
                            </select>
                        </div>

                        {members.length > 0 ? (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Assigned Members ({members.length})
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {members.map((member) => (
                                        <div
                                            key={member.id}
                                            className="flex items-center gap-2 px-3 py-2 bg-primary-50 text-primary-700 rounded-lg text-sm border border-primary-200"
                                        >
                                            <div className="w-6 h-6 rounded-full bg-primary-600 text-white flex items-center justify-center text-xs font-medium">
                                                {member?.email?.charAt(0).toUpperCase()}
                                            </div>
                                            <span className="font-medium">{member.email}</span>
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveMember(member.id)}
                                                className="ml-1 hover:text-red-600 transition-colors"
                                            >
                                                <X size={16} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-6 text-gray-400 text-sm">
                                No members assigned yet
                            </div>
                        )}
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
                                Save Members
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}
