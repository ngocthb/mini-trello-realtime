import { Trash2, Calendar, Edit2, Github, UserPlus, ExternalLink, CheckCircle2, Circle, Loader2 } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { formatDateTime, formatColor } from "../../utils/helpers";
import { updateTask } from "../../services/taskServices";
import { useState, useEffect } from "react";

const STATUS = {
    TO_DO: "TO_DO",
    IN_PROGRESS: "IN_PROGRESS",
    COMPLETE: "COMPLETE"
};

export default function TaskCard({ task, onEditTask, onDeleteTask, onAssignMembers, onAttachGithub, onUpdateTask }) {
    const [isUpdating, setIsUpdating] = useState(false);
    const [showStatusMenu, setShowStatusMenu] = useState(false);
    const [currentStatus, setCurrentStatus] = useState(task.status);


    useEffect(() => {
        setCurrentStatus(task.status);
    }, [task.status]);

    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: task.id,
        data: {
            type: 'task',
            task: task
        }
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0 : 1,
    };

    const handleStatusChange = async (newStatus) => {
        if (newStatus === currentStatus) {
            setShowStatusMenu(false);
            return;
        }

        const previousStatus = currentStatus;


        setCurrentStatus(newStatus);
        setShowStatusMenu(false);
        setIsUpdating(true);

        try {
            await updateTask(task.id, { status: newStatus });


            if (onUpdateTask) {
                onUpdateTask(task.id, { status: newStatus });
            }
        } catch (error) {
            console.error("Failed to update status:", error);

            setCurrentStatus(previousStatus);
        } finally {
            setIsUpdating(false);
        }
    };


    const getStatusColor = (status) => {
        if (status === STATUS.COMPLETE) return "bg-green-100 text-green-800 border-green-300";
        if (status === STATUS.IN_PROGRESS) return "bg-purple-100 text-purple-800 border-purple-300";
        return "bg-blue-100 text-blue-800 border-blue-300";
    };

    const getStatusLabel = (status) => {
        return status.replace('_', ' ');
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`${formatColor(task.color)} rounded-xl p-4 shadow-sm hover:shadow-md transition-all group relative`}
        >
            <div
                {...listeners}
                {...attributes}
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing p-2"
            >
                <div className="w-4 h-4 flex flex-col gap-0.5">
                    <div className="w-full h-0.5 bg-gray-400 rounded"></div>
                    <div className="w-full h-0.5 bg-gray-400 rounded"></div>
                    <div className="w-full h-0.5 bg-gray-400 rounded"></div>
                </div>
            </div>

            <div className="absolute top-2 left-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                    onClick={() => onEditTask && onEditTask(task)}
                    className="p-1 hover:bg-blue-100 rounded"
                    title="Edit task"
                >
                    <Edit2 size={14} className="text-gray-400 hover:text-blue-600" />
                </button>
                <button
                    onClick={() => onAssignMembers && onAssignMembers(task)}
                    className="p-1 hover:bg-purple-100 rounded"
                    title="Assign members"
                >
                    <UserPlus size={14} className="text-gray-400 hover:text-purple-600" />
                </button>
                <button
                    onClick={() => onAttachGithub && onAttachGithub(task)}
                    className="p-1 hover:bg-gray-800 rounded"
                    title="Attach GitHub"
                >
                    <Github size={14} className="text-gray-400 hover:text-gray-800" />
                </button>
                <button
                    onClick={() => onDeleteTask && onDeleteTask(task.id)}
                    className="p-1 hover:bg-red-100 rounded"
                    title="Delete task"
                >
                    <Trash2 size={14} className="text-gray-400 hover:text-red-600" />
                </button>
            </div>

            <div className="mt-6">



                <h3 className="font-semibold text-gray-800 mb-2">
                    {task.name}
                </h3>

                {task.description && (
                    <p className="text-xs text-gray-600 mb-2">
                        {task.description}
                    </p>
                )}

                <div className="flex items-center justify-between">
                    {task.expiredAt && (
                        <div className="flex items-center gap-1 text-xs text-gray-600 mb-2">

                            <span>{formatDateTime(task.expiredAt)}</span>
                        </div>
                    )}

                    <div className="mb-3 relative">
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                setShowStatusMenu(!showStatusMenu);
                            }}
                            disabled={isUpdating}
                            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border transition-all hover:shadow-sm ${getStatusColor(currentStatus)} ${isUpdating ? 'opacity-50 cursor-wait' : 'cursor-pointer'}`}
                        >

                            <span>{getStatusLabel(currentStatus)}</span>
                        </button>

                        {showStatusMenu && !isUpdating && (
                            <>
                                <div
                                    className="fixed inset-0 z-10"
                                    onClick={() => setShowStatusMenu(false)}
                                />
                                <div className="absolute top-full left-0 mt-1 bg-white rounded-lg shadow-xl border border-gray-200 py-1 z-20 min-w-[140px]">
                                    <button
                                        onClick={() => handleStatusChange(STATUS.TO_DO)}
                                        className={`w-full flex items-center gap-2 px-3 py-2 text-xs font-medium hover:bg-blue-50 transition-colors ${currentStatus === STATUS.TO_DO ? 'bg-blue-50 text-blue-800' : 'text-gray-700'}`}
                                    >
                                        <Circle size={14} className="text-blue-600" />
                                        <span>To Do</span>
                                    </button>
                                    <button
                                        onClick={() => handleStatusChange(STATUS.IN_PROGRESS)}
                                        className={`w-full flex items-center gap-2 px-3 py-2 text-xs font-medium hover:bg-purple-50 transition-colors ${currentStatus === STATUS.IN_PROGRESS ? 'bg-purple-50 text-purple-800' : 'text-gray-700'}`}
                                    >
                                        <Loader2 size={14} className="text-purple-600" />
                                        <span>In Progress</span>
                                    </button>
                                    <button
                                        onClick={() => handleStatusChange(STATUS.COMPLETE)}
                                        className={`w-full flex items-center gap-2 px-3 py-2 text-xs font-medium hover:bg-green-50 transition-colors ${currentStatus === STATUS.COMPLETE ? 'bg-green-50 text-green-800' : 'text-gray-700'}`}
                                    >
                                        <CheckCircle2 size={14} className="text-green-600" />
                                        <span>Complete</span>
                                    </button>
                                </div>
                            </>
                        )}
                    </div>

                </div>

            </div>
        </div>
    );
}
