"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { Upload, FileText, CheckCircle2 } from "lucide-react"
import { apiClient } from "@/lib/api-client"

export function UploadZone() {
  const [isDragging, setIsDragging] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      await uploadFile(files[0])
    }
  }, [])

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      await uploadFile(files[0])
    }
  }, [])

  const uploadFile = async (file: File) => {
    setIsUploading(true)
    setUploadError(null)

    try {
      console.log("[v0] Uploading file:", file.name)
      await apiClient.uploadDocument(file)
      setUploadedFile(file)
      console.log("[v0] Upload successful")
    } catch (error) {
      console.error("[v0] Upload failed:", error)
      setUploadError(error instanceof Error ? error.message : "Upload failed")
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            "border-2 border-dashed rounded-xl p-12 transition-all text-center",
            isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-muted/50",
            isUploading && "opacity-50 pointer-events-none",
          )}
        >
          {uploadedFile ? (
            <div className="space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-success/10 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-success" />
              </div>
              <div>
                <p className="text-lg font-semibold">Fichier uploadé avec succès !</p>
                <p className="text-muted-foreground mt-1">{uploadedFile.name}</p>
              </div>
              <button onClick={() => setUploadedFile(null)} className="text-sm text-primary hover:underline">
                Changer de fichier
              </button>
            </div>
          ) : (
            <>
              <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Upload className="w-8 h-8 text-primary" />
              </div>
              <div className="space-y-2 mb-4">
                <p className="text-lg font-semibold">
                  {isUploading ? "Upload en cours..." : "Glissez-déposez votre document ici"}
                </p>
                <p className="text-sm text-muted-foreground">ou cliquez pour sélectionner un fichier</p>
              </div>
              {uploadError && (
                <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-lg mb-4">{uploadError}</div>
              )}
              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <FileText className="w-4 h-4" />
                <span>PDF, Word ou PowerPoint acceptés</span>
              </div>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.ppt,.pptx"
                onChange={handleFileSelect}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={isUploading}
              />
            </>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
