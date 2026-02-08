"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import CreateBoardModal from "../../../components/modals/CreateBoardModal";
import EditBoardModal from "../../../components/modals/EditBoardModal";
import AddMemberModal from "../../../components/modals/AddMemberModal";
import DeleteBoardModal from "../../../components/modals/DeleteBoardModal";
import BoardCard from "../../../components/BoardCard";
import { createBoard, getBoards, updateBoard, favoriteBoard, deleteBoard } from "../../../services/boardServices";
import { sendInvite } from "../../../services/inviteServices";
import Link from "next/link";


export default function BoardsPage() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedBoard, setSelectedBoard] = useState(null);
    const [boardToDelete, setBoardToDelete] = useState(null);
    const [boards, setBoards] = useState();
    const [loading, setLoading] = useState(false);
    const [openDropdown, setOpenDropdown] = useState(null);
    const [activeTab, setActiveTab] = useState('all');
    const fetchBoards = async () => {
        try {
            setLoading(true);
            const response = await getBoards();
            setBoards(response);
        }
        catch (error) {
            console.error("Failed to fetch boards:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBoards();
    }, []);

    const handleCreateBoard = async (newBoard) => {
        try {
            const board = {
                id: boards.length + 1,
                ...newBoard,
                isFavorite: false,
                members: 1,
                tasks: 0,
                lastUpdated: "Just now"
            };

            const newsData = await createBoard({
                name: newBoard.name,
                description: newBoard.description,
                color: newBoard.color,
                isPrivate: newBoard.isPrivate
            });

            await fetchBoards();
        } catch (error) {
            console.error("Failed to create board:", error);
        }

    };

    const toggleFavorite = async (boardId) => {
        try {
            const isFavorite = boards.find(b => b.id === boardId).isFavorite;
            const data = boards.find(b => b.id === boardId);
            await favoriteBoard(boardId, {
                ...data,
                isFavorite: !isFavorite
            });
            setBoards(boards.map(board =>
                board.id === boardId ? { ...board, isFavorite: !board.isFavorite } : board
            ));
        } catch (error) {
            console.error("Failed to toggle favorite:", error);
        }
    };

    const handleEditBoard = (boardId) => {
        const board = boards.find(b => b.id === boardId);
        setSelectedBoard(board);
        setIsEditModalOpen(true);
        setOpenDropdown(null);
    };

    const handleUpdateBoard = async (boardId, updatedData) => {
        try {
            await updateBoard(boardId, {
                name: updatedData.name,
                description: updatedData.description,
                color: updatedData.color,
                isPrivate: updatedData.isPrivate
            });

            setBoards([{ ...selectedBoard, ...updatedData }, ...boards.filter(b => b.id !== boardId)]);

        } catch (error) {
            console.error("Failed to update board:", error);
        }
    };

    const handleAddMember = (boardId) => {
        const board = boards.find(b => b.id === boardId);
        setSelectedBoard(board);
        setIsAddMemberModalOpen(true);
        setOpenDropdown(null);
    };

    const handleAddMemberSubmit = async (memberData) => {
        try {

            await sendInvite({
                boardId: selectedBoard?.id,
                memberIds: memberData
            });
        } catch (error) {
            console.error("Failed to add members:", error);
        }


    };

    const handleRemoveMember = async (memberId) => {
        console.log("Remove member:", memberId, "from board:", selectedBoard?.id);

    };

    const handleDeleteBoard = (boardId) => {
        const board = boards.find(b => b.id === boardId);
        setBoardToDelete(board);
        setIsDeleteModalOpen(true);
        setOpenDropdown(null);
    };

    const confirmDeleteBoard = async () => {
        if (!boardToDelete) return;

        try {

            setIsDeleteModalOpen(false);
            await deleteBoard(boardToDelete.id);
            setBoards(boards.filter(b => b.id !== boardToDelete.id));
            setBoardToDelete(null);
        } catch (error) {
            console.error("Failed to delete board:", error);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="loader">Loading...</div>
            </div>
        );
    }


    const filteredBoards = boards?.filter(board => {
        if (activeTab === 'favorites') return board.isFavorite;
        if (activeTab === 'private') return board.isPrivate;
        return true;
    });

    return (
        <div className="p-6 space-y-6 h-screen flex flex-col">

            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">My Boards</h1>
                    <p className="text-gray-600 mt-1">Manage and organize projects</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 px-6 py-3 bg-primary-800 text-white rounded-lg font-semibold hover:bg-primary-900 transition-all transform hover:scale-105 shadow-lg"
                >
                    <Plus className="w-5 h-5" />
                    Create Board
                </button>
            </div>

            <div className="flex gap-4 border-b">
                <button
                    onClick={() => setActiveTab('all')}
                    className={`px-4 py-3 text-sm font-semibold transition-colors ${activeTab === 'all'
                        ? 'text-primary-800 border-b-2 border-primary-800'
                        : 'text-gray-600 hover:text-gray-900'
                        }`}
                >
                    All Boards ({boards?.length || 0})
                </button>
                <button
                    onClick={() => setActiveTab('favorites')}
                    className={`px-4 py-3 text-sm font-semibold transition-colors ${activeTab === 'favorites'
                        ? 'text-primary-800 border-b-2 border-primary-800'
                        : 'text-gray-600 hover:text-gray-900'
                        }`}
                >
                    Favorites ({boards?.filter(b => b.isFavorite).length || 0})
                </button>
                <button
                    onClick={() => setActiveTab('private')}
                    className={`px-4 py-3 text-sm font-semibold transition-colors ${activeTab === 'private'
                        ? 'text-primary-800 border-b-2 border-primary-800'
                        : 'text-gray-600 hover:text-gray-900'
                        }`}
                >
                    Private ({boards?.filter(b => b.isPrivate).length || 0})
                </button>
            </div>


            <div className="flex-1 overflow-y-auto p-4 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-6">
                    {filteredBoards?.map((board) => (
                        <BoardCard
                            onClick={() => { Link.push(`/boards/${board.id}`); }}
                            key={board.id}
                            board={board}
                            openDropdown={openDropdown}
                            setOpenDropdown={setOpenDropdown}
                            onToggleFavorite={toggleFavorite}
                            onEdit={handleEditBoard}
                            onAddMember={handleAddMember}
                            onDelete={handleDeleteBoard}
                        />
                    ))}


                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="group bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border-2 border-dashed border-gray-300 hover:border-primary-400 hover:from-primary-50 hover:to-primary-100 transition-all duration-300 min-h-[280px] flex items-center justify-center"
                    >
                        <div className="text-center space-y-3">
                            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto shadow-md group-hover:shadow-lg group-hover:scale-110 transition-all">
                                <Plus className="w-8 h-8 text-gray-400 group-hover:text-primary-800" />
                            </div>
                            <div>
                                <div className="font-semibold text-gray-700 group-hover:text-primary-900">
                                    Create New Board
                                </div>
                                <div className="text-sm text-gray-500">
                                    Start organizing your tasks
                                </div>
                            </div>
                        </div>
                    </button>
                </div>

            </div>

            <CreateBoardModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onCreateBoard={handleCreateBoard}
            />

            <EditBoardModal
                isOpen={isEditModalOpen}
                onClose={() => {
                    setIsEditModalOpen(false);
                    setSelectedBoard(null);
                }}
                onUpdateBoard={handleUpdateBoard}
                board={selectedBoard}
            />

            <AddMemberModal
                isOpen={isAddMemberModalOpen}
                onClose={() => {
                    setIsAddMemberModalOpen(false);
                    setSelectedBoard(null);
                }}
                onAddMember={handleAddMemberSubmit}
                onRemoveMember={handleRemoveMember}
                boardName={selectedBoard?.name}
                boardMembers={selectedBoard?.members}
                ownerId={selectedBoard?.ownerId}
            />

            <DeleteBoardModal
                isOpen={isDeleteModalOpen}
                onClose={() => {
                    setIsDeleteModalOpen(false);
                    setBoardToDelete(null);
                }}
                onConfirm={confirmDeleteBoard}
                boardName={boardToDelete?.name}
            />
        </div>
    );
}
