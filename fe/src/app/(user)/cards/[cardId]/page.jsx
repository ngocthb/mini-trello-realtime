"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getCardDetail } from "../../../../services/cardService";
import {
    Calendar,
    Clock,
    CheckSquare,
    List,
    Github
} from "lucide-react";
import { formatDateTime, formatColor } from "../../../../utils/helpers";

export default function CardDetailPage() {
    const params = useParams();
    const router = useRouter();
    const [cardData, setCardData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchCardDetail = async () => {
            try {
                setIsLoading(true);
                const response = await getCardDetail(params.cardId);
                console.log("Card detail response:", response);


                if (response && response.card) {
                    setCardData(response);
                } else {
                    setCardData(null);
                }
            } catch (error) {
                console.error("Failed to fetch card detail:", error);
                setCardData(null);
            } finally {
                setIsLoading(false);
            }
        };

        if (params.cardId) {
            fetchCardDetail();
        }
    }, [params.cardId]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!cardData) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Card not found</h2>
                    <button
                        onClick={() => router.back()}
                        className="text-blue-600 hover:text-blue-800"
                    >
                        Go back
                    </button>
                </div>
            </div>
        );
    }

    const { card, tasks = [] } = cardData;

    const getTaskCountByStatus = (status) => {
        return tasks.filter(task => task.status === status).length;
    };

    const totalTasks = tasks.length;
    const todoTasks = getTaskCountByStatus('TO_DO');
    const inProgressTasks = getTaskCountByStatus('IN_PROGRESS');
    const doneTasks = getTaskCountByStatus('COMPLETE');

    return (
        <div className="min-h-screen">
            <div className="max-w-7xl mx-auto p-3 sm:p-4 lg:p-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

                    <div className="lg:col-span-1 space-y-4">
                        <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200">
                            <div className={`${formatColor(card?.color)} p-4`}>
                                <h1 className="text-xl font-bold text-gray-900 mb-1.5">{card?.name}</h1>
                                {card?.description && (
                                    <p className="text-xs text-gray-600 leading-relaxed">{card.description}</p>
                                )}
                            </div>


                        </div>

                        <div className="bg-white rounded-xl shadow-md p-4 border border-gray-200">
                            <h3 className="text-xs font-semibold text-gray-700 mb-3 uppercase tracking-wider">
                                Task Statistics
                            </h3>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between p-2.5 bg-blue-50 rounded-lg">
                                    <div className="flex items-center gap-2">
                                        <List size={14} className="text-blue-600" />
                                        <span className="text-xs font-medium text-gray-700">Total Tasks</span>
                                    </div>
                                    <span className="text-lg font-bold text-blue-600">{totalTasks}</span>
                                </div>

                                <div className="flex items-center justify-between p-2.5 bg-yellow-50 rounded-lg">
                                    <div className="flex items-center gap-2">
                                        <Clock size={14} className="text-yellow-600" />
                                        <span className="text-xs font-medium text-gray-700">To Do</span>
                                    </div>
                                    <span className="text-lg font-bold text-yellow-600">{todoTasks}</span>
                                </div>

                                <div className="flex items-center justify-between p-2.5 bg-purple-50 rounded-lg">
                                    <div className="flex items-center gap-2">
                                        <Clock size={14} className="text-purple-600" />
                                        <span className="text-xs font-medium text-gray-700">In Progress</span>
                                    </div>
                                    <span className="text-lg font-bold text-purple-600">{inProgressTasks}</span>
                                </div>

                                <div className="flex items-center justify-between p-2.5 bg-green-50 rounded-lg">
                                    <div className="flex items-center gap-2">
                                        <CheckSquare size={14} className="text-green-600" />
                                        <span className="text-xs font-medium text-gray-700">Done</span>
                                    </div>
                                    <span className="text-lg font-bold text-green-600">{doneTasks}</span>
                                </div>
                            </div>


                        </div>
                    </div>


                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden h-[calc(100vh-7rem)]">

                            <div className="bg-primary-700 p-4 sticky top-0 z-10">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h2 className="text-lg font-bold text-white">List Tasks</h2>
                                        <p className="text-blue-100 text-xs mt-0.5">{totalTasks} tasks</p>
                                    </div>
                                    <div className="bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-full">
                                        <span className="text-white font-bold text-base">{totalTasks}</span>
                                    </div>
                                </div>
                            </div>


                            <div className="overflow-y-auto h-[calc(100%-5.5rem)] custom-scrollbar">
                                {tasks.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center h-full py-12">
                                        <div className="bg-gray-100 rounded-full p-4 mb-3">
                                            <List size={32} className="text-gray-300" />
                                        </div>
                                        <p className="text-gray-500 font-medium text-sm">
                                            Don't have any tasks yet.
                                        </p>
                                        <p className="text-gray-400 text-xs mt-1">
                                            Use the "Add Task" button to create your first task.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="p-4 space-y-3">
                                        {tasks.map((task, index) => (
                                            <div
                                                key={task.id || index}
                                                className={`${formatColor(task.color)} rounded-lg p-3 hover:shadow-lg transition-all duration-200 cursor-pointer border-l-3 ${task.status === 'COMPLETE' ? 'border-green-500 bg-green-50/50' :
                                                    task.status === 'IN_PROGRESS' ? 'border-purple-500 bg-purple-50/50' :
                                                        'border-blue-500 bg-blue-50/50'
                                                    }`}
                                            >
                                                <div className="flex items-start justify-between mb-2">
                                                    <div className="flex-1 mr-2">
                                                        <div className="flex items-center gap-1.5 mb-1">
                                                            <span className="text-[10px] font-semibold text-gray-400">#{index + 1}</span>
                                                            <h3 className="font-bold text-gray-900 text-sm">{task.name}</h3>
                                                        </div>
                                                        {task.description && (
                                                            <p className="text-xs text-gray-600 leading-relaxed line-clamp-2">
                                                                {task.description}
                                                            </p>
                                                        )}
                                                    </div>
                                                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold whitespace-nowrap ${task.status === 'TO_DO' ? 'bg-blue-500 text-white' :
                                                        task.status === 'IN_PROGRESS' ? 'bg-purple-500 text-white' :
                                                            task.status === 'COMPLETE' ? 'bg-green-500 text-white' :
                                                                'bg-gray-500 text-white'
                                                        }`}>
                                                        {task.status.replace('_', ' ')}
                                                    </span>
                                                </div>

                                                {task.github && (
                                                    <div className="mt-2 pt-2 border-t border-gray-200/50">
                                                        <div className="flex items-start gap-1.5 bg-gray-900 rounded-md p-2">
                                                            <Github size={12} className="text-white mt-0.5 flex-shrink-0" />
                                                            <div className="flex-1 min-w-0">
                                                                <div className="flex items-center gap-1.5 mb-0.5">
                                                                    <span className="text-[10px] font-bold text-white capitalize">{task.github.type}</span>
                                                                    <span className="text-[10px] text-gray-400">•</span>
                                                                    <span className="text-[10px] text-gray-400 truncate">{task.github.name}</span>
                                                                </div>
                                                                {task.github.details && (
                                                                    <p className="text-[10px] text-gray-300 line-clamp-1 leading-relaxed">
                                                                        {task.github.details}
                                                                    </p>
                                                                )}
                                                                {task.github.githubId && (
                                                                    <p className="text-[10px] text-gray-500 mt-0.5 font-mono">
                                                                        {task.github.type === 'commit'
                                                                            ? task.github.githubId.substring(0, 7)
                                                                            : `#${task.github.githubId}`
                                                                        }
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}


                                                {task.expiredAt && (
                                                    <div className="flex items-center gap-1 pt-2 border-t border-gray-200/50 mt-2">
                                                        <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-md">
                                                            <Calendar size={11} className="text-red-500" />
                                                            <span className="text-[10px] font-medium text-gray-700">
                                                                {formatDateTime(task.expiredAt)}
                                                            </span>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>


        </div>
    );
}
