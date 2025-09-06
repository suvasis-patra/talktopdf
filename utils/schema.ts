import * as z from "zod";

import { ACCEPTED_MIME, MAX_FILE_SIZE_MB } from "./constants";

export const ZUploadPDFSchema = z.object({
  title: z
    .string()
    .min(2, { message: "Title must be at least 2 characters." })
    .max(100, { message: "Title must be 100 characters or less." }),
  pdf: z
    .instanceof(File, { message: "Please choose a PDF file." })
    .refine((file) => ACCEPTED_MIME.includes(file.type), {
      message: "Only PDF files are allowed.",
    })
    .refine((file) => file.size <= MAX_FILE_SIZE_MB * 1024 * 1024, {
      message: `Max file size is ${MAX_FILE_SIZE_MB} MB`,
    }),
});
