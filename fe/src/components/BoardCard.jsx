"use client";

import { Star, Lock, MoreVertical, Users, Edit, UserPlus, Trash2 } from "lucide-react";
import { formatColor, timeAgo } from "../utils/helpers";
import { useRouter } from "next/navigation";

export default function BoardCard({
    board,
    openDropdown,
    setOpenDropdown,
    onToggleFavorite,
    onEdit,
    onAddMember,
    onDelete
}) {
    const router = useRouter();

    const handleCardClick = () => {
        router.push(`/boards/${board.id}`);
    };

    return (
        <div
            onClick={handleCardClick}
            className="group bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 hover:border-gray-200 cursor-pointer"
        >
            <div className={`h-24 ${formatColor(board.color)} relative`}>
                <div className="absolute top-3 right-3 flex gap-2">
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite(board.id);
                        }}
                        className="p-2 bg-white/20 backdrop-blur-sm rounded-lg hover:bg-white/30 transition-colors"
                    >
                        <Star
                            className={`w-4 h-4 ${board.isFavorite ? "fill-yellow-400 text-yellow-400" : "text-white"}`}
                        />
                    </button>
                    <div className="relative">
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                setOpenDropdown(openDropdown === board.id ? null : board.id);
                            }}
                            className="p-2 bg-white/20 backdrop-blur-sm rounded-lg hover:bg-white/30 transition-colors opacity-0 group-hover:opacity-100"
                        >
                            <MoreVertical className="w-4 h-4 text-white" />
                        </button>

                        {openDropdown === board.id && (
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onEdit(board.id);
                                    }}
                                    className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center gap-2 text-gray-700"
                                >
                                    <Edit className="w-4 h-4" />
                                    Edit Board
                                </button>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onAddMember(board.id);
                                    }}
                                    className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center gap-2 text-gray-700"
                                >
                                    <UserPlus className="w-4 h-4" />
                                    Add Member
                                </button>
                                <hr className="my-2" />
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDelete(board.id);
                                    }}
                                    className="w-full px-4 py-2 text-left hover:bg-red-50 flex items-center gap-2 text-red-600"
                                >
                                    <Trash2 className="w-4 h-4" />
                                    Delete Board
                                </button>
                            </div>
                        )}
                    </div>
                </div>
                {board.isPrivate && (
                    <div className="absolute bottom-3 left-3 flex items-center gap-1 px-2 py-1 bg-white/20 backdrop-blur-sm rounded-md">
                        <Lock className="w-3 h-3 text-white" />
                        <span className="text-xs font-medium text-white">Private</span>
                    </div>
                )}
            </div>

            <div className="p-5 space-y-3">
                <div>
                    <h3 className="text-lg font-bold text-gray-900 group-hover:text-primary-800 transition-colors">
                        {board.name}
                    </h3>
                    <p className="text-sm text-gray-500 line-clamp-2 mt-1">
                        {board.description || "No description"}
                    </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                            <Users className="w-4 h-4" />
                            <span>{board?.members?.length || 0}</span>
                        </div>

                    </div>
                </div>

                {board?.updatedAt ? (
                    <div className="text-xs text-gray-400">
                        Updated {board?.updatedAt ? timeAgo(board?.updatedAt) : "just now"}
                    </div>
                ) : (
                    <div className="text-xs text-gray-400">
                        Created {board?.createdAt ? timeAgo(board?.createdAt) : "just now"}
                    </div>
                )}
            </div>
        </div>
    );
}
