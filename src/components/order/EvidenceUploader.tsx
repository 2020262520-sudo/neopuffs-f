"use client";

import { useEffect, useState } from "react";
import {
    ImagePlus,
    Video,
    X,
} from "lucide-react";

interface Props {
    files: File[];
    onChange: (files: File[]) => void;
    disabled?: boolean;
}

function isVideo(file: File) {
    return file.type.startsWith("video/") ||
        /\.(mp4|mov)$/i.test(file.name);
}

function Preview({ file }: { file: File }) {
    const [url, setUrl] = useState("");

    useEffect(() => {
        const objectUrl = URL.createObjectURL(file);

        setUrl(objectUrl);

        return () => {
            URL.revokeObjectURL(objectUrl);
        };
    }, [file]);

    if (!url) return null;

    return isVideo(file) ? (
        <video
            src={url}
            controls
            playsInline
            preload="metadata"
            className="h-24 w-full rounded-xl bg-black object-contain"
        />
    ) : (
        <img
            src={url}
            alt={file.name}
            className="h-24 w-full rounded-xl object-cover"
        />
    );
}

export default function EvidenceUploader({
    files,
    onChange,
    disabled,
}: Props) {
    const [error, setError] = useState("");

    const imageCount = files.filter(
        file => !isVideo(file)
    ).length;

    const videoCount = files.filter(isVideo).length;

    function addFiles(
        selected: FileList | null,
        video: boolean,
    ) {
        if (!selected || disabled) return;

        setError("");

        const next = [...files];

        for (const file of Array.from(selected)) {
            if (video) {
                if (
                    !isVideo(file) ||
                    !/\.(mp4|mov)$/i.test(file.name)
                ) {
                    setError("请选择MP4或MOV视频");
                    return;
                }

                if (next.filter(isVideo).length >= 1) {
                    setError("最多上传一个视频");
                    return;
                }

                if (file.size > 50 * 1024 * 1024) {
                    setError("视频不能超过50MB");
                    return;
                }
            } else {
                if (
                    !/\.(jpe?g|png|webp|heic|heif)$/i.test(
                        file.name
                    )
                ) {
                    setError("请选择支持的照片格式");
                    return;
                }

                if (
                    next.filter(item => !isVideo(item)).length >= 5
                ) {
                    setError("最多上传5张照片");
                    return;
                }

                if (file.size > 10 * 1024 * 1024) {
                    setError("单张照片不能超过10MB");
                    return;
                }
            }

            if (!file.size) {
                setError("不能上传空文件");
                return;
            }

            next.push(file);
        }

        onChange(next);
    }

    return (
        <div className="space-y-3">
            <p className="text-sm font-semibold">
                上传售后凭证
                <span className="ml-1 text-red-500">*</span>
            </p>

            <div className="grid grid-cols-2 gap-3">
                <label className={
                    "flex flex-col items-center gap-2 rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-4 " +
                    (disabled || imageCount >= 5
                        ? "pointer-events-none opacity-40"
                        : "cursor-pointer")
                }>
                    <ImagePlus size={26} />

                    <span className="text-xs font-semibold">
                        上传照片
                    </span>

                    <span className="text-[10px] text-gray-500">
                        {imageCount}/5 · 每张10MB
                    </span>

                    <input
                        type="file"
                        multiple
                        disabled={disabled || imageCount >= 5}
                        accept=".jpg,.jpeg,.png,.webp,.heic,.heif"
                        className="hidden"
                        onChange={event => {
                            addFiles(event.target.files, false);
                            event.target.value = "";
                        }}
                    />
                </label>

                <label className={
                    "flex flex-col items-center gap-2 rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-4 " +
                    (disabled || videoCount >= 1
                        ? "pointer-events-none opacity-40"
                        : "cursor-pointer")
                }>
                    <Video size={26} />

                    <span className="text-xs font-semibold">
                        上传视频
                    </span>

                    <span className="text-[10px] text-gray-500">
                        {videoCount}/1 · 最大50MB
                    </span>

                    <input
                        type="file"
                        disabled={disabled || videoCount >= 1}
                        accept=".mp4,.mov"
                        className="hidden"
                        onChange={event => {
                            addFiles(event.target.files, true);
                            event.target.value = "";
                        }}
                    />
                </label>
            </div>

            <div className="grid grid-cols-3 gap-2">
                {files.map((file, index) => (
                    <div
                        key={`${file.name}-${index}`}
                        className="relative min-w-0"
                    >
                        <Preview file={file} />

                        <button
                            type="button"
                            disabled={disabled}
                            aria-label="删除凭证"
                            onClick={() => onChange(
                                files.filter((_, i) => i !== index)
                            )}
                            className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white disabled:opacity-30"
                        >
                            <X size={14} />
                        </button>

                        <p className="mt-1 truncate text-[10px] text-gray-500">
                            {file.name}
                        </p>
                    </div>
                ))}
            </div>

            <p className="text-xs leading-relaxed text-gray-500">
                请提供真实有效的售后凭证，至少上传一张照片或一个视频。
            </p>

            {error && (
                <p className="text-xs text-red-600">
                    {error}
                </p>
            )}
        </div>
    );
}
