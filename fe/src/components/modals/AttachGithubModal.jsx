"use client";

import { useState, useEffect } from "react";
import { X, Github, } from "lucide-react";
import { getAllRepo, getDetailRep, linkRepository, getLinkRepo } from "../../services/githubService";
import { useSelector } from "react-redux";


export default function AttachGithubModal({ isOpen, onClose, task }) {
    const [githubType, setGithubType] = useState("pull");
    const [githubRepo, setGithubRepo] = useState("");
    const [githubNumber, setGithubNumber] = useState("");
    const [repositories, setRepositories] = useState([]);
    const [githubItems, setGithubItems] = useState([]);
    const [loadingItems, setLoadingItems] = useState(false);
    const [data, setData] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const { user } = useSelector((state) => state.auth);



    useEffect(() => {
        if (!isOpen) {
            setGithubType("pull");
            setGithubRepo("");
            setGithubNumber("");
            setGithubItems([]);
            setData(null);
        }
    }, [isOpen]);


    useEffect(() => {
        const fetchRepositories = async () => {
            if (isOpen && user?.githubAccessToken) {
                try {
                    const repos = await getAllRepo();
                    setRepositories(repos || []);
                } catch (error) {
                    console.error("Failed to fetch repositories:", error);
                }
            }
        };

        const getGithubData = async () => {
            if (isOpen && task?.id) {
                setIsLoading(true);
                try {
                    const linkData = await getLinkRepo(task.id);

                    if (linkData && linkData.type) {
                        setGithubType(linkData.type || "pull");
                        setGithubRepo(linkData.name || "");
                        setGithubNumber(linkData.githubId || "");
                        setData(linkData);
                    }
                } catch (error) {
                    console.error("Failed to fetch linked repository data:", error);
                } finally {
                    setIsLoading(false);
                }
            }
        };

        if (isOpen && user?.githubAccessToken) {
            fetchRepositories();
            getGithubData();
        }
    }, [isOpen, user, task?.id]);

    useEffect(() => {
        const fetchGithubItems = async () => {
            if (githubRepo && githubType) {
                setLoadingItems(true);
                setGithubItems([]);
                try {
                    const [owner, repo] = githubRepo.split('/');
                    const typeMap = {
                        pull: 'pulls',
                        issue: 'issues',
                        commit: 'commits'
                    };
                    const data = await getDetailRep(owner, repo, typeMap[githubType]);

                    if (data && typeof data === 'object') {
                        const items = Object.keys(data)
                            .filter(key => key !== 'repoFullName')
                            .map(key => data[key]);
                        setGithubItems(items);
                    }
                } catch (error) {
                    console.error("Failed to fetch github items:", error);
                } finally {
                    setLoadingItems(false);
                }
            }
        };
        fetchGithubItems();
    }, [githubRepo, githubType]);



    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!githubRepo || !githubNumber) return;

        setIsLoading(true);
        try {
            const selectedItem = githubItems.find(item =>
                (item.sha && item.sha === githubNumber) ||
                (githubItems.indexOf(item) + 1).toString() === githubNumber
            );

            const itemTitle = selectedItem?.message || selectedItem?.title || '';

            const response = await linkRepository(
                task.id,
                githubNumber,
                githubType,
                githubRepo,
                itemTitle
            );

            onClose();
        } catch (error) {
            console.error("Failed to save link:", error);
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen || !task) return null;

    if (!user?.githubAccessToken) {
        return (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
                    <div className="text-center">
                        <Github className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">GitHub Not Connected</h3>
                        <p className="text-gray-600 mb-4">Please connect your GitHub account to attach links to tasks.</p>
                        <button
                            onClick={onClose}
                            className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden">
                <div className="flex items-center justify-between p-6 border-b">
                    <div className="flex items-center gap-2">
                        <Github className="w-5 h-5 text-gray-700" />
                        <h2 className="text-xl font-bold text-gray-900">Attach GitHub Link</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="p-6 space-y-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Task: <span className="font-normal text-gray-600">{task.name}</span>
                            </label>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                                <select
                                    value={githubType}
                                    onChange={(e) => {
                                        setGithubType(e.target.value);
                                        setGithubNumber("");
                                    }}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition text-sm"
                                >
                                    <option value="pull">Pull Request</option>
                                    <option value="issue">Issue</option>
                                    <option value="commit">Commit</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Repository</label>
                                <select
                                    value={githubRepo}
                                    onChange={(e) => {
                                        setGithubRepo(e.target.value);
                                        setGithubNumber("");
                                    }}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition text-sm"
                                >
                                    <option value="">Select a repository...</option>
                                    {repositories.map((repo) => (
                                        <option key={repo.id} value={repo.fullName}>
                                            {repo.fullName}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                {githubType === 'commit' ? 'Commit' : `${githubType === 'pull' ? 'Pull Request' : 'Issue'}`}
                            </label>
                            <select
                                value={githubNumber}
                                onChange={(e) => setGithubNumber(e.target.value)}
                                disabled={!githubRepo || loadingItems}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition text-sm disabled:bg-gray-100 disabled:cursor-not-allowed"
                            >
                                <option value="">
                                    {loadingItems ? 'Loading...' : `Select ${githubType === 'commit' ? 'a commit' : githubType === 'pull' ? 'a PR' : 'an issue'}...`}
                                </option>
                                {githubItems.map((item, index) => (
                                    <option key={index} value={item.sha || index + 1}>
                                        {item.sha
                                            ? `${item.sha.substring(0, 7)} - ${item.message}`
                                            : `#${index + 1} - ${item.message || item.title || 'No description'}`
                                        }
                                    </option>
                                ))}
                            </select>
                        </div>


                    </div>

                    <div className="p-6 border-t bg-gray-50">
                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={isLoading}
                                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isLoading || !githubRepo || !githubNumber}
                                className="flex-1 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isLoading ? 'Đang tải...' : (data ? 'Cập nhật Link' : 'Lưu Link')}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}
