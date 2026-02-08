"use client";

import { useEffect, useState } from "react";
import { X, UserPlus, Search, Trash2 } from "lucide-react";
import { searchUserByEmail } from "../../services/userServices";
import Avatar from "../ui/Avatar";

export default function AddMemberModal({ isOpen, onClose, onAddMember, onRemoveMember, boardName, boardMembers = [], ownerId }) {
    const [searchQuery, setSearchQuery] = useState("");
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [pendingMembers, setPendingMembers] = useState([]);

    const searchUsers = async () => {
        const res = await searchUserByEmail(searchQuery.toLocaleLowerCase().trim());
        return res;

    }

    useEffect(() => {
        if (searchQuery.trim() === "") {
            setFilteredUsers([]);
            return;
        }
        const fetchUsers = async () => {
            const users = await searchUsers();
            setFilteredUsers(users || []);
        }
        fetchUsers();
    }, [searchQuery]);

    const handleAddToPending = (user) => {
        const isAlreadyPending = pendingMembers.some(m => m.id === user.id);
        const isAlreadyMember = boardMembers.some(m => m.id === user.id);

        if (!isAlreadyPending && !isAlreadyMember) {
            setPendingMembers([...pendingMembers, user]);
        }
        setSearchQuery("");
        setFilteredUsers([]);
    };

    const handleRemoveFromPending = (userId) => {
        setPendingMembers(pendingMembers.filter(m => m.id !== userId));
    };

    const handleDone = () => {
        const memberIds = pendingMembers.map(member => member.id);

        if (memberIds.length > 0) {
            onAddMember(memberIds);
        }

        setPendingMembers([]);
        onClose();
    };


    const handleCancel = () => {
        setPendingMembers([]);
        setSearchQuery("");
        setFilteredUsers([]);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">

                <div className="flex items-center justify-between p-6 border-b">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Manage Members</h2>
                        <p className="text-sm text-gray-500 mt-1">{boardName}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>


                <div className="p-6 space-y-2">


                    {boardMembers && boardMembers.length > 0 && (
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Current Members ({boardMembers.length})
                            </label>
                            <div >
                                <div className="grid grid-cols-6 gap-3">
                                    {boardMembers.map((member, i) => (
                                        <div key={i} className="flex flex-col items-center">
                                            <div className="relative group">
                                                <Avatar name={member.email} size="md" imageUrl={member.avatar} />
                                                {ownerId !== member.id && (
                                                    <button
                                                        type="button"
                                                        onClick={() => onRemoveMember?.(member.id)}
                                                        className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center transition-colors shadow-md"
                                                        title="Remove member"
                                                    >
                                                        <X className="w-3 h-3 text-white" />
                                                    </button>
                                                )}
                                            </div>
                                            <span className="text-xs text-gray-700 mt-1.5 truncate w-full text-center" title={member.email}>
                                                {member.email?.split('@')[0]}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {pendingMembers.length > 0 && (
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Pending to Add ({pendingMembers.length})
                            </label>
                            <div >
                                <div className="grid grid-cols-6 gap-3">
                                    {pendingMembers.map((member) => (
                                        <div key={member.id} className="flex flex-col items-center">
                                            <div className="relative group">
                                                <Avatar name={member.email} size="md" imageUrl={member.avatar} />
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveFromPending(member.id)}
                                                    className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center transition-colors shadow-md"
                                                    title="Remove from pending"
                                                >
                                                    <X className="w-3 h-3 text-white" />
                                                </button>
                                            </div>
                                            <span className="text-xs text-gray-700 mt-1.5 truncate w-full text-center" title={member.email}>
                                                {member.email?.split('@')[0]}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Add New Member
                        </label>
                        <div className="relative mb-3">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search users by email..."
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition text-sm"
                            />
                        </div>

                        <div className="max-h-36 overflow-y-auto space-y-2 border border-gray-200 rounded-lg p-2">
                            {filteredUsers.length > 0 ? (
                                filteredUsers
                                    .filter(user =>
                                        !boardMembers.some(m => m.id === user.id) &&
                                        !pendingMembers.some(m => m.id === user.id)
                                    )
                                    .map((user) => (
                                        <button
                                            key={user.id}
                                            type="button"
                                            onClick={() => handleAddToPending(user)}
                                            className="w-full flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors text-left"
                                        >
                                            <Avatar name={user.email} size="sm" imageUrl={user.avatar} />
                                            <div className="flex-1">
                                                <div className="font-semibold text-sm text-gray-900">{user.name}</div>
                                                <div className="text-xs text-gray-500">{user.email}</div>
                                            </div>
                                            <UserPlus className="w-4 h-4 text-gray-400" />
                                        </button>
                                    ))
                            ) : (
                                <div className="text-center py-4 text-sm text-gray-500">
                                    {searchQuery ? 'No users found' : 'Start typing to search users'}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={handleCancel}
                            className="flex-1 px-6 py-3 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={handleDone}
                            className="flex-1 px-6 py-3 bg-primary-800 text-white rounded-lg font-semibold hover:bg-primary-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Done {pendingMembers.length > 0 && `(${pendingMembers.length})`}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
