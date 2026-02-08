import { useState } from "react";

export default function Avatar({ imageUrl, name, size = "md", className = "" }) {
    const [imageError, setImageError] = useState(false);

    const sizeClasses = {
        sm: "w-8 h-8 text-xs",
        md: "w-10 h-10 text-sm",
        lg: "w-12 h-12 text-base",
        xl: "w-16 h-16 text-lg"
    };

    const getInitial = (name) => {
        if (!name) return "?";
        return name.charAt(0).toUpperCase();
    };

    const showImage = imageUrl && !imageError;

    return (
        <div className={`${sizeClasses[size]} rounded-full overflow-hidden flex items-center justify-center ${className}`}>
            {showImage ? (
                <img
                    src={imageUrl}
                    alt={name || "Avatar"}
                    className="w-full h-full object-cover"
                    onError={() => setImageError(true)}
                />
            ) : (
                <div className="w-full h-full bg-primary-600 flex items-center justify-center text-white font-semibold">
                    {getInitial(name)}
                </div>
            )}
        </div>
    );
}
