import { Plus, GripVertical, Trash2, Edit2 } from "lucide-react";
import { useSortable, SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useDroppable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import TaskCard from "./TaskCard";
import { useRouter } from "next/navigation";

export default function CardColumn({ id, title, description, color, tasks, onAddTask, onEditCard, onDeleteCard, onEditTask, onDeleteTask, onAssignMembers, onAttachGithub, onUpdateTask }) {
    const router = useRouter();

    const {
        attributes,
        listeners,
        setNodeRef: setSortableRef,
        transform,
        transition,
        isDragging
    } = useSortable({
        id: id,
        transition: {
            duration: 200,
            easing: 'cubic-bezier(0.25, 1, 0.5, 1)',
        },
    });

    const { setNodeRef: setDroppableRef, isOver } = useDroppable({
        id: id,
    });

    const style = {
        transform: CSS.Translate.toString(transform),
        transition,
        opacity: isDragging ? 0 : 1,
    };

    return (
        <div
            ref={setSortableRef}
            style={style}
            className={`min-h-[400px] p-3 rounded-lg bg-gray-50 border-2 border-gray-200 transition-opacity duration-200 will-change-transform ${isDragging ? 'ring-2 ring-primary-500 shadow-2xl' : ''
                }`}
        >
            <div
                ref={setDroppableRef}
                className={`min-h-[380px] rounded-lg transition-all duration-200 ${isOver ? 'bg-gray-100 ring-2 ring-primary-400' : 'bg-transparent'
                    }`}
            >
                <div className="flex items-start justify-between mb-4">
                    <div
                        className="flex-1 mr-2 cursor-pointer hover:opacity-80 transition-opacity"
                        onClick={() => router.push(`/cards/${id}`)}
                    >
                        <h2 className="font-semibold text-gray-700 flex items-center gap-2">
                            <span className={`w-2 h-2 ${color} rounded-full`}></span>
                            {title}
                        </h2>
                        {description && (
                            <div className="text-sm text-gray-500 mt-1">
                                {description}
                            </div>
                        )}
                    </div>

                    <div className="flex items-center gap-1">
                        <button
                            onClick={() => onAddTask(id)}
                            className="p-1 hover:bg-gray-100 rounded transition-colors"
                            title="Add new task"
                        >
                            <Plus size={16} className="text-gray-400 hover:text-gray-600" />
                        </button>
                        <button
                            onClick={() => onEditCard && onEditCard({ id, name: title, description, color })}
                            className="p-1 hover:bg-blue-100 rounded transition-colors"
                            title="Edit card"
                        >
                            <Edit2 size={16} className="text-gray-400 hover:text-blue-600" />
                        </button>
                        <button
                            onClick={() => onDeleteCard && onDeleteCard(id)}
                            className="p-1 hover:bg-red-100 rounded transition-colors"
                            title="Delete card"
                        >
                            <Trash2 size={16} className="text-gray-400 hover:text-red-600" />
                        </button>
                        <div
                            {...attributes}
                            {...listeners}
                            className="cursor-grab active:cursor-grabbing touch-none p-1 hover:bg-gray-100 rounded transition-colors"
                        >
                            <GripVertical size={16} className="text-gray-400 hover:text-gray-600" />
                        </div>
                    </div>
                </div>
                <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
                    <div className="space-y-3">
                        {tasks.map(task => (
                            <TaskCard
                                key={task.id}
                                task={task}
                                onEditTask={onEditTask}
                                onDeleteTask={onDeleteTask}
                                onAssignMembers={onAssignMembers}
                                onAttachGithub={onAttachGithub}
                                onUpdateTask={onUpdateTask}
                            />
                        ))}
                    </div>
                </SortableContext>
            </div>
        </div>
    );
}
