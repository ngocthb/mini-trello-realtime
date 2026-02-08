export default function CardSkeleton() {
    return (
        <div className="min-h-[400px] p-3 rounded-lg bg-gray-50 border-2 border-gray-200 animate-pulse">
            <div className="min-h-[380px] rounded-lg">
                <div className="flex items-start justify-between mb-4">
                    <div className="flex-1 mr-2">
                        <div className="flex items-center gap-2 mb-2">
                            <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                            <div className="h-5 w-32 bg-gray-300 rounded"></div>
                        </div>
                        <div className="h-4 w-48 bg-gray-200 rounded"></div>
                    </div>
                    <div className="flex items-center gap-1">
                        <div className="w-8 h-8 bg-gray-200 rounded"></div>

                    </div>
                </div>

                <div className="space-y-3">
                    <TaskCardSkeleton />
                    <TaskCardSkeleton />
                    <TaskCardSkeleton />
                </div>
            </div>
        </div>
    );
}

function TaskCardSkeleton() {
    return (
        <div className="bg-gray-200 rounded-xl p-4 shadow-sm animate-pulse">
            <div className="mt-6">
                <div className="h-5 w-3/4 bg-gray-300 rounded mb-2"></div>
                <div className="h-4 w-full bg-gray-300 rounded mb-2"></div>
                <div className="h-4 w-24 bg-gray-300 rounded mb-2"></div>
                <div className="flex items-center justify-between mt-3">
                    <div className="flex -space-x-2">
                        <div className="w-6 h-6 rounded-full bg-gray-300"></div>
                        <div className="w-6 h-6 rounded-full bg-gray-300"></div>
                    </div>
                </div>
            </div>
        </div>
    );
}
