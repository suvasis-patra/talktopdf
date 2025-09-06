"use client";
import React, { useMemo, useState } from "react";

import { z } from "zod";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Upload,
  FileText,
  Trash2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { ZUploadPDFSchema } from "@/utils/schema";
import { MAX_FILE_SIZE_MB } from "@/utils/constants";

export type PdfUploadFormValues = z.infer<typeof ZUploadPDFSchema>;

export default function PdfUploadForm() {
  const [uploading, setUploading] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<PdfUploadFormValues>({
    resolver: zodResolver(ZUploadPDFSchema),
    mode: "onSubmit",
    defaultValues: { title: "" },
  });

  const selectedFile = watch("pdf");

  const fileMeta = useMemo(() => {
    if (!selectedFile) return null;
    const sizeMB = (selectedFile.size / (1024 * 1024)).toFixed(2);
    return { name: selectedFile.name, sizeMB };
  }, [selectedFile]);

  async function onSubmit(values: PdfUploadFormValues) {
    try {
      setUploading(true);
      setUploadedUrl(null);

      // Example: Create FormData to send to your backend
      const formData = new FormData();
      formData.append("title", values.title);
      formData.append("file", values.pdf);

      // TODO: replace with your real endpoint
      // const res = await fetch("/api/upload", { method: "POST", body: formData });
      // const data = await res.json();
      // setUploadedUrl(data.url);

      // Simulate upload delay
      await new Promise((r) => setTimeout(r, 1000));
      setUploadedUrl("https://example.com/fake-upload.pdf");
      reset({ title: "" });
      setValue("pdf", undefined as unknown as File);
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  }

  const removeFile = () => {
    setValue("pdf", undefined as unknown as File, { shouldValidate: true });
  };

  return (
    <div className="min-h-[60vh] w-full max-w-xl mx-auto p-6">
      <h1 className="text-2xl font-semibold tracking-tight mb-4">
        Upload a PDF & Chat
      </h1>
      <p className="text-sm text-gray-500 mb-6">
        Provide a title and select a PDF (max {MAX_FILE_SIZE_MB} MB). Submit to
        upload.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Title */}
        <div className="space-y-2">
          <label htmlFor="title" className="block text-sm font-medium">
            Title
          </label>
          <input
            id="title"
            type="text"
            placeholder="e.g., Machine Learning Paper"
            className="w-full rounded-2xl border px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            {...register("title")}
          />
          {errors.title && (
            <div className="flex items-center gap-2 text-sm text-red-600">
              <AlertCircle className="h-4 w-4" />
              <span>{errors.title.message}</span>
            </div>
          )}
        </div>

        {/* PDF Input */}
        <div className="space-y-2">
          <label className="block text-sm font-medium">PDF File</label>

          <Controller
            name="pdf"
            control={control}
            render={({ field: { value, onChange } }) => (
              <div>
                <label
                  htmlFor="pdf"
                  className="flex flex-col items-center justify-center w-full cursor-pointer rounded-2xl border-2 border-dashed p-6 hover:bg-gray-50"
                >
                  <Upload className="h-6 w-6 mb-2" />
                  <span className="text-sm font-medium">
                    Click to choose a PDF
                  </span>
                  <span className="text-xs text-gray-500">
                    or drag & drop (if your UI handles it)
                  </span>
                </label>
                <input
                  id="pdf"
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onChange(file);
                  }}
                />

                {value && fileMeta && (
                  <div className="mt-3 flex items-center justify-between rounded-2xl border p-3">
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5" />
                      <div>
                        <p className="text-sm font-medium line-clamp-1">
                          {fileMeta.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {fileMeta.sizeMB} MB
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={removeFile}
                      className="inline-flex items-center gap-1 text-sm text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" /> Remove
                    </button>
                  </div>
                )}
              </div>
            )}
          />

          {errors.pdf && (
            <div className="flex items-center gap-2 text-sm text-red-600 mt-2">
              <AlertCircle className="h-4 w-4" />
              <span>{errors.pdf.message}</span>
            </div>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={uploading}
          className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {uploading ? (
            <>
              <Upload className="h-5 w-5 animate-pulse" /> Uploading...
            </>
          ) : (
            <>
              <Upload className="h-5 w-5" /> Upload PDF
            </>
          )}
        </button>

        {uploadedUrl && (
          <div className="flex items-center gap-2 rounded-2xl border p-3 text-green-700">
            <CheckCircle2 className="h-5 w-5" />
            <span className="text-sm">
              Uploaded! Preview URL:{" "}
              <a
                className="underline"
                href={uploadedUrl}
                target="_blank"
                rel="noreferrer"
              >
                {uploadedUrl}
              </a>
            </span>
          </div>
        )}
      </form>
    </div>
  );
}
