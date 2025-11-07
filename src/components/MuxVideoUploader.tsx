"use client";

import { useState, useRef } from "react";

interface MuxVideoUploaderProps {
  onUploadComplete: (assetId: string, playbackId: string, duration?: number) => void;
  onError?: (error: string) => void;
}

export default function MuxVideoUploader({
  onUploadComplete,
  onError,
}: MuxVideoUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("video/")) {
      if (onError) onError("Veuillez sélectionner un fichier vidéo");
      return;
    }

    // Validate file size (max 5GB)
    const maxSize = 5 * 1024 * 1024 * 1024; // 5GB
    if (file.size > maxSize) {
      if (onError) onError("La vidéo ne doit pas dépasser 5GB");
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    setUploadStatus("Préparation de l'upload...");

    try {
      // Step 1: Create upload URL
      const uploadResponse = await fetch("/api/mux/upload", {
        method: "POST",
      });

      if (!uploadResponse.ok) {
        throw new Error("Erreur lors de la création de l'upload");
      }

      const { uploadUrl, uploadId } = await uploadResponse.json();

      // Step 2: Upload file to Mux
      setUploadStatus("Upload en cours...");

      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener("progress", (e) => {
        if (e.lengthComputable) {
          const percentComplete = (e.loaded / e.total) * 100;
          setUploadProgress(Math.round(percentComplete));
        }
      });

      xhr.addEventListener("load", async () => {
        if (xhr.status === 200) {
          setUploadStatus("Traitement de la vidéo...");

          // Step 3: Poll for asset ID
          let attempts = 0;
          const maxAttempts = 30;

          const pollAsset = async () => {
            try {
              const assetResponse = await fetch(`/api/mux/upload/${uploadId}`);

              if (assetResponse.ok) {
                const { assetId } = await assetResponse.json();

                if (assetId) {
                  // Step 4: Get asset details
                  const detailsResponse = await fetch(`/api/mux/asset/${assetId}`);

                  if (detailsResponse.ok) {
                    const asset = await detailsResponse.json();

                    if (asset.status === "ready") {
                      setUploadStatus("Vidéo prête !");
                      setIsUploading(false);
                      onUploadComplete(asset.assetId, asset.playbackId, asset.duration);
                      return;
                    }
                  }
                }
              }

              attempts++;
              if (attempts < maxAttempts) {
                setTimeout(pollAsset, 2000);
              } else {
                throw new Error("Timeout lors du traitement de la vidéo");
              }
            } catch (err) {
              console.error("Error polling asset:", err);
              if (onError) onError("Erreur lors de la récupération de la vidéo");
              setIsUploading(false);
            }
          };

          setTimeout(pollAsset, 2000);
        } else {
          throw new Error("Erreur lors de l'upload");
        }
      });

      xhr.addEventListener("error", () => {
        if (onError) onError("Erreur lors de l'upload de la vidéo");
        setIsUploading(false);
      });

      xhr.open("PUT", uploadUrl);
      xhr.send(file);
    } catch (err: any) {
      console.error("Upload error:", err);
      if (onError) onError(err.message || "Erreur lors de l'upload");
      setIsUploading(false);
    }
  };

  return (
    <div>
      <input
        ref={fileInputRef}
        type="file"
        accept="video/*"
        onChange={handleFileSelect}
        disabled={isUploading}
        className="hidden"
      />

      {!isUploading ? (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="btn-primary"
        >
          📹 Choisir une vidéo
        </button>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm text-pearl-700">
            <span>{uploadStatus}</span>
            {uploadProgress > 0 && uploadProgress < 100 && (
              <span>{uploadProgress}%</span>
            )}
          </div>

          {uploadProgress > 0 && uploadProgress < 100 && (
            <div className="w-full h-2 bg-champagne-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary-500 transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          )}

          {uploadProgress === 100 && (
            <div className="flex items-center gap-2 text-sm text-blue-600">
              <svg
                className="w-4 h-4 animate-spin"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Traitement en cours...
            </div>
          )}
        </div>
      )}

      <p className="text-xs text-pearl-500 mt-2">
        Formats acceptés : MP4, MOV, AVI, etc. Taille max : 5GB
      </p>
    </div>
  );
}
