import React, { useMemo, useState } from "react";
import ImageUpload from "./components/ImageUpload";
import "./App.css";

const MOCK_LABELS = [
    { label: "Sneaker", score: 0.93 },
    { label: "Denim jacket", score: 0.88 },
    { label: "Backpack", score: 0.82 },
    { label: "Sunglasses", score: 0.76 },
    { label: "Watch", score: 0.71 },
];

export default function App() {
    const [labels, setLabels] = useState([]);
    const [loading, setLoading] = useState(false);
    const [errMsg, setErrMsg] = useState("");
    const [useMock, setUseMock] = useState(true); // flip off when billing is enabled
    const [selectedLabel, setSelectedLabel] = useState(null);

    const topLabels = useMemo(() => {
        const arr = [...labels].sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
        return arr.slice(0, 12);
    }, [labels]);

    const handleImageUpload = async (imageFile) => {
        // Clear button in ImageUpload calls onImageUpload(null)
        if (!imageFile) {
            setLabels([]);
            setErrMsg("");
            setLoading(false);
            return;
        }

        setLoading(true);
        setErrMsg("");
        setLabels([]);

        // MOCK MODE (for now)
        if (useMock) {
            setTimeout(() => {
                setLabels(MOCK_LABELS);
                setLoading(false);
            }, 450);
            return;
        }

        // REAL MODE (turn on later)
        const formData = new FormData();
        formData.append("image", imageFile);

        try {
            const res = await fetch("http://localhost:8080/api/vision/analyze", {
                method: "POST",
                body: formData,
            });
            const data = await res.json();
            if (!res.ok || data.error) throw new Error(data.error || `Request failed (${res.status})`);
            setLabels(data.labels || []);
        } catch (err) {
            console.error(err);
            setErrMsg(err.message || "Upload failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f6f6f6]">
            {/* Top bar */}
            <div className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-black/5">
                <div className="w-full px-6 py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-xl bg-black text-white grid place-items-center font-bold">
                            VS
                        </div>
                        <div>
                            <div className="font-semibold leading-tight">AI Visual Shopper</div>
                            <div className="text-xs text-gray-500">Pinterest-style item detection UI</div>
                        </div>
                    </div>

                    <label className="flex items-center gap-2 text-sm text-gray-700">
                        <input
                            type="checkbox"
                            checked={useMock}
                            onChange={(e) => setUseMock(e.target.checked)}
                        />
                        Use mock detections
                    </label>
                </div>
            </div>

            {/* Main content */}
            <div className="w-full px-6 py-6">
                <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-6">
                    {/* Left: upload + preview */}
                    <div className="rounded-3xl bg-white shadow-sm ring-1 ring-black/5 p-6">
                        <div className="flex items-start justify-between gap-3 mb-4">
                            <div>
                                <h2 className="text-xl font-semibold">Upload</h2>
                                <p className="text-sm text-gray-500">
                                    Drop an image in. We’ll list detected items on the right.
                                </p>
                            </div>

                            {loading && (
                                <div className="text-sm text-gray-600 bg-gray-100 px-3 py-1.5 rounded-full">
                                    Analyzing…
                                </div>
                            )}
                        </div>

                        <ImageUpload onImageUpload={handleImageUpload} />

                        {errMsg && (
                            <div className="mt-4 rounded-2xl bg-red-50 text-red-700 p-4 text-sm">
                                {errMsg}
                            </div>
                        )}

                        <div className="mt-6 rounded-2xl bg-gray-50 p-4 text-sm text-gray-600">
                            <div className="font-medium text-gray-800 mb-1">Next step</div>
                            When billing is enabled, uncheck “Use mock detections” and you’ll be live.
                        </div>
                        {selectedLabel && topLabels.length > 0 && (
                            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-black text-white px-3 py-1.5 text-sm">
                                Selected: {selectedLabel.label}
                                <button className="ml-1 opacity-80 hover:opacity-100" onClick={() => setSelectedLabel(null)}>
                                    ✕
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Right: results panel */}
                    <div className="rounded-3xl bg-white shadow-sm ring-1 ring-black/5 p-6 h-fit lg:sticky lg:top-20">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-semibold">Detected items</h2>
                            <span className="text-xs text-gray-500">
                            {topLabels.length ? `${topLabels.length} shown` : "—"}
                          </span>
                        </div>

                        {!loading && topLabels.length === 0 && (
                            <div className="rounded-2xl border border-dashed border-gray-200 p-6 text-center text-gray-500">
                                Upload an image to see items here.
                            </div>
                        )}

                        {loading && (
                            <div className="space-y-3">
                                {Array.from({ length: 6 }).map((_, i) => (
                                    <div key={i} className="rounded-2xl border border-gray-200 p-4">
                                        <div className="h-4 w-2/3 bg-gray-100 rounded mb-2" />
                                        <div className="h-2 w-full bg-gray-100 rounded" />
                                    </div>
                                ))}
                            </div>
                        )}

                        {!loading && topLabels.length > 0 && (
                            <div className="space-y-3">
                                {topLabels.map((l, idx) => {
                                    const pct = Math.round(((l.score ?? 0) * 100) * 10) / 10;
                                    const isSelected = selectedLabel?.label === l.label;

                                    return (
                                        <button
                                            key={`${l.label}-${idx}`}
                                            onClick={() => setSelectedLabel(l)}
                                            className={`w-full text-left rounded-2xl border p-4 transition
        ${isSelected ? "border-black ring-2 ring-black/10 bg-gray-50" : "border-gray-200 hover:bg-gray-50"}
      `}
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <div className="font-medium text-gray-900 truncate">{l.label}</div>
                                                    <div className="text-xs text-gray-500 mt-1">Confidence: {pct}%</div>
                                                </div>

                                                <span className={`shrink-0 text-xs px-2 py-1 rounded-full ${isSelected ? "bg-black text-white" : "bg-gray-100 text-gray-700"}`}>
          {isSelected ? "Selected" : "Click"}
        </span>
                                            </div>

                                            <div className="mt-3 h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                                                <div className="h-2 bg-black rounded-full" style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} />
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        )}

                        <div className="mt-5 text-xs text-gray-500">
                            Coming soon: click “Shop” → show product cards + links.
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
