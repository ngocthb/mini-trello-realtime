"use client";

import { Bell, Camera, Check, X, Mail, User, UserCircle, Upload, Loader2, Clock, Send } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState, useRef } from "react";
import { uploadImage } from "../../../services/cloudinaryService";
import { updateUserProfile } from "../../../services/userServices";
import { acceptInviteById, rejectInvite } from "../../../services/inviteServices";
import { saveProfile } from "../../../store/slices/authSlice";
import { formatTimestamp } from "../../../utils/helpers";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "../../../config/firebase";

export default function ProfilePage() {
    const { user } = useSelector((state) => state?.auth);
    const dispatch = useDispatch();

    const [isEditing, setIsEditing] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    const [invites, setInvites] = useState([]);
    const [sentInvites, setSentInvites] = useState([]);
    const [loadingInvites, setLoadingInvites] = useState(false);
    const [loadingSentInvites, setLoadingSentInvites] = useState(false);
    const [processingInvite, setProcessingInvite] = useState(null);

    const [formData, setFormData] = useState({
        username: user?.username || "",
        avatar: user?.avatar || "",
    });

    const fileInputRef = useRef(null);


    const isInviteExpired = (expiresAt) => {
        if (!expiresAt) return false;
        const timestamp = expiresAt._seconds ? expiresAt._seconds * 1000 : new Date(expiresAt).getTime();
        return Date.now() > timestamp;
    };




    useEffect(() => {
        if (user) {
            setFormData({
                username: user.username || "",
                avatar: user.avatar || "",
            });
        }
    }, [user]);

    useEffect(() => {
        if (!user?.id) return;

        setLoadingInvites(true);

        let boardsMap = {};

        const unsubscribeBoards = onSnapshot(
            collection(db, "boards"),
            (boardsSnapshot) => {
                boardsMap = {};
                boardsSnapshot.docs.forEach((doc) => {
                    boardsMap[doc.id] = {
                        id: doc.id,
                        ...doc.data(),
                    };
                });
            }
        );

        const invitesQuery = query(
            collection(db, "invites"),
            where("memberId", "==", user.id)
        );

        const unsubscribeInvites = onSnapshot(
            invitesQuery,
            (snapshot) => {
                const invitesData = snapshot.docs
                    .map(doc => {
                        const inviteData = doc.data();
                        return {
                            id: doc.id,
                            ...inviteData,
                            boardData: boardsMap[inviteData.boardId] || null,
                        };
                    })
                    .sort((a, b) => {
                        const aTime = a.createdAt?.toDate?.() || new Date(a.createdAt);
                        const bTime = b.createdAt?.toDate?.() || new Date(b.createdAt);
                        return bTime - aTime;
                    });

                setInvites(invitesData);
                setLoadingInvites(false);
            },
            (error) => {
                console.error("Error listening to invites:", error);
                setLoadingInvites(false);
            }
        );

        return () => {
            unsubscribeBoards();
            unsubscribeInvites();
        };
    }, [user?.id]);


    useEffect(() => {
        if (!user?.id) return;

        setLoadingSentInvites(true);

        let boardsMapSent = {};
        const unsubscribeBoardsSent = onSnapshot(
            collection(db, "boards"),
            (boardsSnapshot) => {
                boardsMapSent = {};
                boardsSnapshot.docs.forEach((doc) => {
                    boardsMapSent[doc.id] = {
                        id: doc.id,
                        ...doc.data(),
                    };
                });
            }
        );

        const sentInvitesQuery = query(
            collection(db, "invites"),
            where("invitedBy", "==", user.id)
        );

        const unsubscribeSentInvites = onSnapshot(
            sentInvitesQuery,
            (snapshot) => {
                const sentInvitesData = snapshot.docs
                    .map(doc => {
                        const inviteData = doc.data();
                        return {
                            id: doc.id,
                            ...inviteData,
                            boardData: boardsMapSent[inviteData.boardId] || null,
                        };
                    })
                    .sort((a, b) => {
                        const aTime = a.createdAt?.toDate?.() || new Date(a.createdAt);
                        const bTime = b.createdAt?.toDate?.() || new Date(b.createdAt);
                        return bTime - aTime;
                    });

                setSentInvites(sentInvitesData);
                setLoadingSentInvites(false);
            },
            (error) => {
                console.error("Error listening to sent invites:", error);
                setLoadingSentInvites(false);
            }
        );

        return () => {
            unsubscribeBoardsSent();
            unsubscribeSentInvites();
        };
    }, [user?.id]);

    const handleAvatarClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            setIsUploading(true);
            const avatarUrl = await uploadImage(file, 'avatars');
            setFormData(prev => ({ ...prev, avatar: avatarUrl }));
            await handleUpdateProfile({
                username: formData.username,
                avatar: avatarUrl
            });
        } catch (error) {
            console.error("Error uploading avatar:", error);
        } finally {
            setIsUploading(false);
        }
    };

    const handleUpdateProfile = async (customData = null) => {
        try {
            setIsUpdating(true);
            const dataToUpdate = customData || formData;
            const updatedUser = await updateUserProfile(dataToUpdate);
            dispatch(saveProfile({ user: updatedUser }));
            setIsEditing(false);
        } catch (error) {
            console.error("Error updating profile:", error);
        } finally {
            setIsUpdating(false);
        }
    };

    const handleAcceptInvite = async (inviteId) => {
        try {
            setProcessingInvite(inviteId);
            await acceptInviteById(inviteId);
        } catch (error) {
            console.error("Error accepting invite:", error);
        } finally {
            setProcessingInvite(null);
        }
    };

    const handleRejectInvite = async (inviteId) => {
        try {
            setProcessingInvite(inviteId);
            await rejectInvite(inviteId);
        } catch (error) {
            console.error("Error rejecting invite:", error);
        } finally {
            setProcessingInvite(null);
        }
    };

    const activeInvites = invites.filter(invite => invite.status === "PENDING" && !isInviteExpired(invite.expiresAt));
    const pendingSentInvites = sentInvites.filter(invite => invite.status === "PENDING" && !isInviteExpired(invite.expiresAt));
    console.log(sentInvites);
    return (
        <div className="flex-1 mx-auto mt-8 px-4 pb-12">


            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">


                <div className="order-1 lg:order-1 lg:col-span-2">
                    <div className="bg-white shadow-card rounded-xl p-6">
                        <div className="flex flex-col md:flex-row gap-6">
                            <div className="flex flex-col items-center">
                                <div className="relative group">
                                    <img
                                        src={formData.avatar || "/default-avatar.png"}
                                        alt="Avatar"
                                        className="w-32 h-32 rounded-full object-cover border-4 border-primary-200 shadow-lg aspect-square"
                                    />


                                    <button
                                        onClick={handleAvatarClick}
                                        disabled={isUploading}
                                        className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                                    >
                                        {isUploading ? (
                                            <Loader2 className="w-8 h-8 text-white animate-spin" />
                                        ) : (
                                            <Camera className="w-8 h-8 text-white" />
                                        )}
                                    </button>

                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                        className="hidden"
                                    />
                                </div>
                                <p className="text-sm text-gray-500 mt-2 text-center">
                                    Click to upload avatar
                                </p>
                            </div>


                            <div className="flex-1">
                                {isEditing ? (
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Name
                                            </label>
                                            <input
                                                type="text"
                                                value={formData.username}
                                                onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                                placeholder="Enter your name"
                                            />
                                        </div>

                                        <div className="flex gap-3">
                                            <button
                                                onClick={() => handleUpdateProfile()}
                                                disabled={isUpdating}
                                                className="flex items-center gap-2 bg-primary-500 text-white px-4 py-2 rounded-lg hover:bg-primary-600 transition disabled:opacity-50"
                                            >
                                                {isUpdating ? (
                                                    <>
                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                        Saving...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Check className="w-4 h-4" />
                                                        Save
                                                    </>
                                                )}
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setIsEditing(false);
                                                    setFormData({
                                                        username: user?.username || "",
                                                        avatar: user?.avatar || ""
                                                    });
                                                }}
                                                disabled={isUpdating}
                                                className="flex items-center gap-2 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition disabled:opacity-50"
                                            >
                                                <X className="w-4 h-4" />
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div>
                                        <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
                                            <UserCircle className="w-6 h-6 text-primary-500" />
                                            {user?.username || "User"}
                                        </h2>

                                        <div className="space-y-3">
                                            <div className="flex items-center gap-2 text-gray-600">
                                                <Mail className="w-5 h-5 text-primary-400" />
                                                <span className="font-semibold">Email:</span>
                                                <span>{user?.email}</span>
                                            </div>

                                            <div className="flex items-center gap-2 text-gray-600">
                                                <User className="w-5 h-5 text-primary-400" />
                                                <span className="font-semibold">Role:</span>
                                                <span className="capitalize">{user?.role || "User"}</span>
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => setIsEditing(true)}
                                            className="mt-6 bg-primary-500 text-white px-6 py-2 rounded-lg hover:bg-primary-600 transition shadow-md"
                                        >
                                            Edit Profile
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="order-3">
                        <div className="bg-white shadow-card rounded-xl p-6 mt-4">
                            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2 text-primary-600">
                                <Send className="w-5 h-5" />
                                Sent Invitations
                                {sentInvites.length > 0 && (
                                    <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                                        {pendingSentInvites.length}
                                    </span>
                                )}
                            </h3>

                            {loadingSentInvites ? (
                                <div className="flex justify-center items-center py-8">
                                    <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
                                </div>
                            ) : sentInvites.length === 0 ? (
                                <div className="text-center py-8">
                                    <Send className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                                    <p className="text-gray-500">No sent invitations</p>
                                </div>
                            ) : (
                                <div className="space-y-3 max-h-[220px] overflow-y-auto pr-2">
                                    {sentInvites.map((invite) => {
                                        const expired = isInviteExpired(invite.expiresAt);
                                        const isPending = invite.status === "PENDING";

                                        return (
                                            <div
                                                key={invite.id}
                                                className={`border rounded-lg p-2 transition ${expired
                                                    ? 'border-red-200 bg-red-50 opacity-75'
                                                    : !isPending
                                                        ? 'border-gray-200 bg-gray-50 opacity-60'
                                                        : 'border-blue-100 bg-blue-50/30 hover:shadow-md'
                                                    }`}
                                            >
                                                <div className="mb-3">
                                                    <div className="flex items-center justify-between mb-1">
                                                        <h4 className="font-semibold text-gray-800">
                                                            BOARD:   {invite.board?.name || invite.boardData?.name || "Board"}
                                                        </h4>
                                                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${invite.status === 'PENDING'
                                                            ? 'bg-blue-100 text-blue-700'
                                                            : invite.status === 'ACCEPTED'
                                                                ? 'bg-green-100 text-green-700'
                                                                : 'bg-gray-100 text-gray-700'
                                                            }`}>
                                                            {invite.status === 'PENDING' ? 'WAITING' : invite.status}
                                                        </span>
                                                    </div>



                                                    {invite.expiresAt && (
                                                        <div className={`flex items-center gap-1 text-xs mt-2 ${expired ? 'text-red-600 font-semibold' : 'text-gray-500'
                                                            }`}>
                                                            <Clock className="w-3 h-3" />
                                                            <span>
                                                                {expired ? 'Expired' : 'Expires'}: {formatTimestamp(invite.expiresAt)}
                                                            </span>
                                                        </div>
                                                    )}


                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="lg:row-span-2 order-2 lg:order-2 lg:col-span-1">
                    <div className="bg-white shadow-card rounded-xl p-6 ">
                        <h3 className="text-xl font-semibold mb-4 flex items-center gap-2 text-primary-600">
                            <Bell className="w-5 h-5" />
                            My Invitations
                            {invites.length > 0 && (
                                <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                                    {activeInvites.length}
                                </span>
                            )}
                        </h3>

                        {loadingInvites ? (
                            <div className="flex justify-center items-center py-8">
                                <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
                            </div>
                        ) : invites.length === 0 ? (
                            <div className="text-center py-8">
                                <Bell className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                                <p className="text-gray-500">No pending invitations</p>
                            </div>
                        ) : (
                            <div className="space-y-3 max-h-[calc(100vh-220px)] overflow-y-auto pr-2">
                                {invites.map((invite) => {
                                    const expired = isInviteExpired(invite.expiresAt);
                                    const isPending = invite.status === "PENDING";
                                    const canTakeAction = isPending && !expired;

                                    return (
                                        <div
                                            key={invite.id}
                                            className={`border rounded-lg p-2 transition ${expired
                                                ? 'border-red-200 bg-red-50 opacity-75'
                                                : !isPending
                                                    ? 'border-gray-200 bg-gray-50 opacity-60'
                                                    : 'border-gray-200 hover:shadow-md'
                                                }`}
                                        >
                                            <div className="mb-3">
                                                <div className="flex items-center justify-between mb-1">
                                                    <h4 className="font-semibold text-gray-800">
                                                        BOARD:     {invite.board?.name || invite.boardData?.name || "Board"}
                                                    </h4>
                                                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${invite.status === 'PENDING'
                                                        ? 'bg-yellow-100 text-yellow-700'
                                                        : invite.status === 'ACCEPTED'
                                                            ? 'bg-green-100 text-green-700'
                                                            : 'bg-gray-100 text-gray-700'
                                                        }`}>
                                                        {invite.status}
                                                    </span>
                                                </div>

                                                {invite.expiresAt && (
                                                    <div className={`flex items-center gap-1 text-xs mt-2 ${expired ? 'text-red-600 font-semibold' : 'text-gray-500'
                                                        }`}>
                                                        <Clock className="w-3 h-3" />
                                                        <span>
                                                            {expired ? 'Expired' : 'Expires'}: {formatTimestamp(invite.expiresAt)}
                                                        </span>
                                                    </div>
                                                )}

                                            </div>

                                            {canTakeAction && (
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleAcceptInvite(invite.id)}
                                                        disabled={processingInvite === invite.id}
                                                        className="flex-1 flex items-center justify-center gap-1 bg-primary-600 text-white px-3 py-2 rounded-md hover:bg-primary-700 transition text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        {processingInvite === invite.id ? (
                                                            <Loader2 className="w-4 h-4 animate-spin" />
                                                        ) : (
                                                            <>
                                                                <Check className="w-4 h-4" />
                                                                Accept
                                                            </>
                                                        )}
                                                    </button>
                                                    <button
                                                        onClick={() => handleRejectInvite(invite.id)}
                                                        disabled={processingInvite === invite.id}
                                                        className="flex-1 flex items-center justify-center gap-1 bg-red-500 text-white px-3 py-2 rounded-md hover:bg-red-600 transition text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        {processingInvite === invite.id ? (
                                                            <Loader2 className="w-4 h-4 animate-spin" />
                                                        ) : (
                                                            <>
                                                                <X className="w-4 h-4" />
                                                                Reject
                                                            </>
                                                        )}
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>


            </div>
        </div>
    );
}
