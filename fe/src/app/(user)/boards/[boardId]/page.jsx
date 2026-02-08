"use client";

import { useEffect, useState, useRef } from "react";
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors, DragOverlay } from "@dnd-kit/core";
import { SortableContext, horizontalListSortingStrategy, arrayMove } from "@dnd-kit/sortable";
import { useParams } from "next/navigation";
import BoardHeader from "../../../../components/dashboard/BoardHeader";
import CardColumn from "../../../../components/dashboard/CardColumn";
import TaskCard from "../../../../components/dashboard/TaskCard";
import CreateTaskModal from "../../../../components/modals/CreateTaskModal";
import CreateCardModal from "../../../../components/modals/CreateCardModal";
import EditTaskModal from "../../../../components/modals/EditTaskModal";
import EditCardModal from "../../../../components/modals/EditCardModal";
import AddMemberModal from "../../../../components/modals/AddMemberModal";
import AssignMemberModal from "../../../../components/modals/AssignMemberModal";
import AttachGithubModal from "../../../../components/modals/AttachGithubModal";
import CardSkeleton from "../../../../components/skeleton/CardSkeleton";
import { getBoardDetails } from "../../../../services/boardServices";
import { createTask, getTasksByCardId, updateTask, addMemberToTask, deleteTask, moveTask } from "../../../../services/taskServices";
import { formatColor } from "../../../../utils/helpers";
import { createCard, updateCard, deleteCard, moveCard } from "../../../../services/cardService";
import { sendInvite } from "../../../../services/inviteServices";


import {
    collection,
    query,
    where,
    orderBy,
    onSnapshot,
    doc,
    getDoc,
} from "firebase/firestore";
import { db } from "../../../../config/firebase";

export default function BoardDetails() {
    const [cards, setCards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isCreateTaskModalOpen, setIsCreateTaskModalOpen] = useState(false);
    const [isCreateColumnModalOpen, setIsCreateColumnModalOpen] = useState(false);
    const [isEditTaskModalOpen, setIsEditTaskModalOpen] = useState(false);
    const [isEditCardModalOpen, setIsEditCardModalOpen] = useState(false);
    const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
    const [isAssignMemberModalOpen, setIsAssignMemberModalOpen] = useState(false);
    const [isAttachGithubModalOpen, setIsAttachGithubModalOpen] = useState(false);
    const [activeColumn, setActiveColumn] = useState(null);
    const [activeTask, setActiveTask] = useState(null);
    const [activeColumnData, setActiveColumnData] = useState(null);
    const [editingTask, setEditingTask] = useState(null);
    const [editingCard, setEditingCard] = useState(null);
    const [assigningTask, setAssigningTask] = useState(null);
    const [attachingTask, setAttachingTask] = useState(null);
    const [members, setMembers] = useState([]);
    const [boardData, setBoardData] = useState(null);
    const params = useParams();
    const boardId = params.boardId;

    const taskUnsubscribersRef = useRef({});
    const isDraggingRef = useRef(false);

    useEffect(() => {
        if (!boardId) return;

        setLoading(true);
        const boardRef = doc(db, "boards", boardId);
        const unsubscribeBoard = onSnapshot(boardRef, async (snap) => {
            if (!snap.exists()) return;

            const board = { id: snap.id, ...snap.data() };
            setBoardData(board);

            if (board.members?.length) {
                const memberSnaps = await Promise.all(
                    board.members.map(uid => getDoc(doc(db, "users", uid)))
                );

                const members = memberSnaps
                    .filter(s => s.exists())
                    .map(s => ({ id: s.id, ...s.data() }));

                setMembers(members);
            } else {
                setMembers([]);
            }
        });
        const cardQuery = query(
            collection(db, "cards"),
            where("boardId", "==", boardId),
            orderBy("position")
        );

        const unsubscribeCards = onSnapshot(cardQuery, (cardSnap) => {
            const newCards = cardSnap.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                tasks: [],
            }));

            setCards(prevCards => {
                const prevMap = Object.fromEntries(
                    prevCards.map(c => [c.id, c])
                );

                return newCards.map(card => ({
                    ...card,
                    tasks: prevMap[card.id]?.tasks || [],
                }));
            });


            newCards.forEach(card => {
                if (taskUnsubscribersRef.current[card.id]) return;

                const taskQuery = query(
                    collection(db, "tasks"),
                    where("cardId", "==", card.id),
                    orderBy("position")
                );

                const unsub = onSnapshot(taskQuery, (taskSnap) => {
                    if (isDraggingRef.current) return;

                    const tasks = taskSnap.docs.map(doc => ({
                        id: doc.id,
                        ...doc.data(),
                    }));

                    setCards(prev =>
                        prev.map(c =>
                            c.id === card.id ? { ...c, tasks } : c
                        )
                    );
                });

                taskUnsubscribersRef.current[card.id] = unsub;
            });


            Object.keys(taskUnsubscribersRef.current).forEach(cardId => {
                if (!newCards.find(c => c.id === cardId)) {
                    taskUnsubscribersRef.current[cardId]();
                    delete taskUnsubscribersRef.current[cardId];
                }
            });

            setLoading(false);
        });

        return () => {
            unsubscribeBoard();
            unsubscribeCards();
            Object.values(taskUnsubscribersRef.current).forEach(unsub => unsub());
            taskUnsubscribersRef.current = {};
        };
    }, [boardId]);
    const columns = cards.map(card => ({
        id: card.id,
        name: card.name,
        description: card.description,
        color: formatColor(card.color),
        tasks: card.tasks || []
    }));

    const columnOrder = cards.map(card => card.id);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 3,
            },
        })
    );

    const handleDragStart = (event) => {
        const { active } = event;
        const activeId = active.id;
        isDraggingRef.current = true;

        if (columnOrder.includes(activeId)) {
            const column = columns.find(c => c.id === activeId);
            if (column) {
                setActiveColumnData(column);
                return;
            }
        }
        for (const card of cards) {
            const task = card.tasks?.find(t => t.id === activeId);
            if (task) {
                setActiveTask(task);
                break;
            }
        }
    };

    const handleDragEnd = async (event) => {
        try {
            const { active, over } = event;
            if (!over) return;
            const activeId = active.id;
            const overId = over.id;
            if (columnOrder.includes(activeId) && columnOrder.includes(overId)) {
                const oldIndex = cards.findIndex(c => c.id === activeId);
                const newIndex = cards.findIndex(c => c.id === overId);

                if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
                    const reorderedCards = arrayMove(cards, oldIndex, newIndex);
                    const updatedCards = reorderedCards.map((card, index) => ({
                        ...card,
                        position: index
                    }));
                    setCards(updatedCards);
                    const response = await moveCard(boardId, activeId, newIndex);

                }
                return;
            }
            let sourceCard = null;
            let targetCard = null;
            let taskToMove = null;
            let activeIndex = -1;
            let newPosition = 0;

            for (const card of cards) {
                const taskIndex = card.tasks?.findIndex(task => task.id === activeId);
                if (taskIndex !== -1 && taskIndex !== undefined) {
                    sourceCard = card;
                    taskToMove = card.tasks[taskIndex];
                    activeIndex = taskIndex;
                    break;
                }
            }
            if (!taskToMove || !sourceCard) return;

            for (const card of cards) {
                const taskIndex = card.tasks?.findIndex(task => task.id === overId);
                if (taskIndex !== -1 && taskIndex !== undefined) {
                    targetCard = card;
                    break;
                }
            }
            if (!targetCard) {
                targetCard = cards.find(card => card.id === overId);
            }
            if (!targetCard) return;

            setCards(prevCards => {
                return prevCards.map(card => {

                    if (card.id === sourceCard.id && card.id !== targetCard.id) {
                        return {
                            ...card,
                            tasks: card.tasks.filter(t => t.id !== activeId)
                        };
                    }


                    if (card.id === targetCard.id) {
                        const newTasks = [...(card.tasks || [])];

                        if (sourceCard.id === targetCard.id) {
                            const overIndex = newTasks.findIndex(t => t.id === overId);
                            if (overIndex !== -1) {
                                newTasks.splice(activeIndex, 1);
                                const insertIndex = overIndex > activeIndex ? overIndex - 1 : overIndex;
                                newTasks.splice(insertIndex, 0, taskToMove);
                                newPosition = insertIndex;
                            }
                        } else {
                            const overIndex = newTasks.findIndex(t => t.id === overId);
                            if (overIndex !== -1) {
                                newTasks.splice(overIndex, 0, taskToMove);
                                newPosition = overIndex;
                            } else {
                                newTasks.push(taskToMove);
                                newPosition = newTasks.length - 1;
                            }
                        }

                        return {
                            ...card,
                            tasks: newTasks
                        };
                    }

                    return card;
                });
            });


            const response = await moveTask(targetCard.id, activeId, newPosition);
            isDraggingRef.current = false;

            setActiveTask(null);
            setActiveColumnData(null);
        } catch (error) {

            console.error("Drag operation failed:", error);
        }
    };

    const handleAddTask = (columnId) => {
        setActiveColumn(columnId);
        setIsCreateTaskModalOpen(true);
    };

    const handleCreateColumn = () => {
        setIsCreateColumnModalOpen(true);
    };

    const handleOpenAddMemberModal = () => {
        setIsAddMemberModalOpen(true);
    };

    const handleAddMembers = async (memberIds) => {
        try {
            await sendInvite({ boardId, memberIds });

        } catch (error) {
            console.error("Failed to add members:", error);
        }
    };

    const handleAddNewColumn = async (columnData) => {
        try {
            const newCard = {
                name: columnData.title,
                color: columnData.color,
                description: columnData.description || '',
            };

            const response = await createCard(boardId, {
                name: columnData.title,
                description: columnData.description || '',
                color: columnData.color,

            });

            setCards(prev => [...prev, { ...newCard, id: response.id }]);
        } catch (error) {
            console.error("Failed to create new column:", error);
        }

    };

    const handleCreateTask = async (taskData, columnId) => {
        try {
            const columnToUse = columnId || activeColumn;
            const response = await createTask(taskData, columnToUse);
            setCards(prevCards => {
                return prevCards.map(card => {
                    if (card.id === columnToUse) {
                        return {
                            ...card,
                            tasks: [...(card.tasks || []), { ...taskData, id: response.id }]
                        };
                    }
                    return card;
                });
            });
        } catch (error) {
            console.error("Failed to create new task:", error);
        }
    };

    const handleUpdateCard = async (cardId, updates) => {
        try {
            await updateCard(cardId, updates);
            setCards(prevCards => {
                return prevCards.map(card => {
                    if (card.id === cardId) {
                        return { ...card, ...updates };
                    }
                    return card;
                });
            });
        } catch (error) {
            console.error("Failed to update card:", error);
        }
    };

    const handleEditCard = (card) => {
        setEditingCard(card);
        setIsEditCardModalOpen(true);
    };

    const handleDeleteCard = async (cardId) => {

        try {
            await deleteCard(cardId);
            setCards(prevCards => prevCards.filter(card => card.id !== cardId));
        } catch (error) {
            console.error("Failed to delete card:", error);
        }
    };

    const handleUpdateTask = (taskId, updates) => {
        setCards(prevCards => {
            return prevCards.map(card => {
                const taskIndex = card.tasks?.findIndex(t => t.id === taskId);
                if (taskIndex !== -1 && taskIndex !== undefined) {
                    const updatedTasks = [...card.tasks];
                    updatedTasks[taskIndex] = { ...updatedTasks[taskIndex], ...updates };
                    return { ...card, tasks: updatedTasks };
                }
                return card;
            });
        });
    };

    const handleUpdateTaskFromModal = async (taskId, updates) => {
        try {
            await updateTask(taskId, updates);
            setCards(prevCards => {
                return prevCards.map(card => {
                    const taskIndex = card.tasks?.findIndex(t => t.id === taskId);
                    if (taskIndex !== -1 && taskIndex !== undefined) {
                        const updatedTasks = [...card.tasks];
                        updatedTasks[taskIndex] = { ...updatedTasks[taskIndex], ...updates };
                        return { ...card, tasks: updatedTasks };
                    }
                    return card;
                });
            });
        } catch (error) {
            console.error("Failed to update task:", error);
        }
    };

    const handleEditTask = (task) => {
        setEditingTask(task);
        setIsEditTaskModalOpen(true);
    };

    const handleAssignMembers = (task) => {
        setAssigningTask(task);
        setIsAssignMemberModalOpen(true);
    };

    const handleAttachGithub = (task) => {
        setAttachingTask(task);
        setIsAttachGithubModalOpen(true);
    };

    const handleUpdateMembers = async (taskId, members) => {
        try {
            const memberIds = members.map(m => m.id);
            await addMemberToTask(taskId, memberIds);
            setCards(prevCards => {
                return prevCards.map(card => {
                    const taskIndex = card.tasks?.findIndex(t => t.id === taskId);
                    if (taskIndex !== -1 && taskIndex !== undefined) {
                        const updatedTasks = [...card.tasks];
                        updatedTasks[taskIndex] = { ...updatedTasks[taskIndex], members };
                        return { ...card, tasks: updatedTasks };
                    }
                    return card;
                });
            });
        } catch (error) {
            console.error("Failed to update task members:", error);
        }
    };



    const handleDeleteTask = async (taskId) => {


        try {
            await deleteTask(taskId);
            setCards(prevCards => {
                return prevCards.map(card => {
                    return {
                        ...card,
                        tasks: card.tasks?.filter(t => t.id !== taskId) || []
                    };
                });
            });
        } catch (error) {
            console.error("Failed to delete task:", error);
        }
    };


    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
        >
            <div className="p-6 space-y-6 h-screen flex flex-col">
                <BoardHeader
                    onCreateCard={handleCreateColumn}
                    onAddMember={handleOpenAddMemberModal}
                    members={members}
                    boardData={boardData}
                />
                <div className="flex-1 overflow-y-auto p-4 mb-6">
                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <CardSkeleton />
                            <CardSkeleton />
                            <CardSkeleton />
                            <CardSkeleton />
                        </div>
                    ) : (
                        <SortableContext items={columnOrder} strategy={horizontalListSortingStrategy}>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                {columns.map((column) => (
                                    <CardColumn
                                        key={column.id}
                                        id={column.id}
                                        title={column.name}
                                        description={column.description}
                                        color={column.color}
                                        tasks={column.tasks}
                                        onAddTask={handleAddTask}
                                        onEditCard={handleEditCard}
                                        onDeleteCard={handleDeleteCard}
                                        onEditTask={handleEditTask}
                                        onDeleteTask={handleDeleteTask}
                                        onAssignMembers={handleAssignMembers}
                                        onAttachGithub={handleAttachGithub}
                                        onUpdateTask={handleUpdateTask}
                                    />
                                ))}
                            </div>
                        </SortableContext>
                    )}
                </div>


            </div>

            <CreateTaskModal
                isOpen={isCreateTaskModalOpen}
                onClose={() => setIsCreateTaskModalOpen(false)}
                onCreateTask={handleCreateTask}
                columnId={activeColumn}
                columns={columns}
                boardMembers={members}
            />


            <CreateCardModal
                isOpen={isCreateColumnModalOpen}
                onClose={() => setIsCreateColumnModalOpen(false)}
                onCreateCard={handleAddNewColumn}
            />

            <EditTaskModal
                isOpen={isEditTaskModalOpen}
                onClose={() => {
                    setIsEditTaskModalOpen(false);
                    setEditingTask(null);
                }}
                onUpdateTask={handleUpdateTaskFromModal}
                task={editingTask}
                boardMembers={members}
            />

            <EditCardModal
                isOpen={isEditCardModalOpen}
                onClose={() => {
                    setIsEditCardModalOpen(false);
                    setEditingCard(null);
                }}
                onUpdateCard={handleUpdateCard}
                card={editingCard}
            />

            <AddMemberModal
                isOpen={isAddMemberModalOpen}
                onClose={() => setIsAddMemberModalOpen(false)}
                onAddMember={handleAddMembers}
                boardName={boardData?.name}
                boardMembers={members}
                ownerId={boardData?.ownerId}
            />

            <AssignMemberModal
                isOpen={isAssignMemberModalOpen}
                onClose={() => {
                    setIsAssignMemberModalOpen(false);
                    setAssigningTask(null);
                }}
                onUpdateMembers={handleUpdateMembers}
                task={assigningTask}
                boardMembers={members}
            />

            <AttachGithubModal
                isOpen={isAttachGithubModalOpen}
                onClose={() => {
                    setIsAttachGithubModalOpen(false);
                    setAttachingTask(null);
                }}

                task={attachingTask}
            />

            <DragOverlay dropAnimation={null}>
                {activeTask ? (
                    <div className="rotate-3 opacity-90">
                        <TaskCard task={activeTask} />
                    </div>
                ) : activeColumnData ? (
                    <div className="rotate-2 opacity-95">
                        <CardColumn
                            id={activeColumnData.id}
                            title={activeColumnData.name}
                            description={activeColumnData.description}
                            color={activeColumnData.color}
                            tasks={activeColumnData.tasks}
                            onAddTask={() => { }}
                            onEditCard={() => { }}
                            onDeleteCard={() => { }}
                            onEditTask={() => { }}
                            onDeleteTask={() => { }}
                            onAssignMembers={() => { }}
                            onAttachGithub={() => { }}
                        />
                    </div>
                ) : null}
            </DragOverlay>
        </DndContext>
    );
}
