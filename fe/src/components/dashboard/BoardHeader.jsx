import { Plus, Filter, UserPlus } from "lucide-react";
import Avatar from "../ui/Avatar";

export default function BoardHeader({ onCreateCard, onAddMember, members, boardData }) {


    const maxVisible = 5;
    const visibleMembers = members?.slice(0, maxVisible);
    const remainingCount = members?.length - maxVisible;

    return (
        <div className="flex justify-between items-center mb-6 border-b pb-2 border-gray-200 ">
            <div>
                <h1 className="text-2xl font-bold text-primary-800">{boardData?.name}</h1>
                <p className="text-sm text-gray-500">{boardData?.description}</p>
            </div>

            <div className="flex items-center gap-6">
                <div className="flex -space-x-2">
                    {visibleMembers.map((member, index) => (
                        <Avatar
                            key={index}
                            imageUrl={member.avatar}
                            name={member.email}
                            size="md"
                            className="border-2 border-gray-50"
                        />
                    ))}
                    {remainingCount > 0 && (
                        <div className="w-10 h-10 rounded-full bg-gray-200 border-2 border-gray-50 flex items-center justify-center text-gray-700 font-semibold text-sm">
                            +{remainingCount}
                        </div>
                    )}

                </div>


                <button
                    onClick={onAddMember}
                    className="flex items-center gap-2 px-4 py-2 bg-primary-800 text-white rounded-lg hover:bg-primary-900"
                >
                    <UserPlus size={18} />
                    Add Member
                </button>

                <button
                    onClick={onCreateCard}
                    className="flex items-center gap-2 px-4 py-2 bg-primary-800 text-white rounded-lg hover:bg-primary-900"
                >
                    <Plus size={18} />
                    Create card
                </button>
            </div>
        </div>
    );
}
