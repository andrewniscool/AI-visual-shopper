import React, { useState, useRef } from "react";

export default function ImageUpload({ onImageUpload }) {
    const [previewUrl, setPreviewUrl] = useState(null);
    const [animate, setAnimate] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef(null);

    const handleFile = (file) => {
        if (!file) return;
        const url = URL.createObjectURL(file);
        setPreviewUrl(url);
        setAnimate(false);
        void setTimeout(() => setAnimate(true), 0);
        onImageUpload(file);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        handleFile(e.dataTransfer.files[0]);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => setIsDragging(false);
    const handleClick = () => fileInputRef.current.click();
    const handleFileChange = (e) => handleFile(e.target.files[0]);
    const handleClearImage = () => {
        setPreviewUrl(null);
        setAnimate(false);
        fileInputRef.current.value = null;
        onImageUpload(null);
    };

    return (
        <div className="w-full flex flex-col items-center gap-4">
            {!previewUrl && (
                <div
                    className={`w-full p-6 border-4 border-dashed rounded-lg text-center cursor-pointer transition ${
                        isDragging ? "border-blue-400 bg-blue-50" : "border-gray-300 bg-white"
                    }`}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onClick={handleClick}
                >
                    <p className="text-gray-600">Drag & Drop your image here or click to upload</p>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        ref={fileInputRef}
                        hidden
                    />
                </div>
            )}

            {previewUrl && (
                <>
                    <img
                        src={previewUrl}
                        alt="Preview"
                        className={`w-full rounded-lg shadow-md transition-opacity duration-500 ${
                            animate ? "opacity-100" : "opacity-0"
                        }`}
                    />
                    <div className="flex gap-4">
                        <button
                            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md shadow"
                            onClick={handleClick}
                        >
                            Replace Image
                        </button>
                        <button
                            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md shadow"
                            onClick={handleClearImage}
                        >
                            Clear
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}
