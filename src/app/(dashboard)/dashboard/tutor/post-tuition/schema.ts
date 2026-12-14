import { z } from "zod"

/** Dropdown options shared by the form and the schema. */
export const SUBJECTS = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "English",
  "Programming",
] as const

export const CLASS_LEVELS = [
  "Class 6-8",
  "SSC",
  "HSC",
  "Admission",
  "University",
] as const

export const MODES = ["Online", "Offline"] as const

export const TUITION_TYPES = ["Group batch", "1-on-1"] as const

export const CLASS_DAYS = [
  "Sat",
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
] as const

/** Zod schema for posting a new tuition listing (tutor dashboard). */
export const postTuitionSchema = z.object({
  title: z
    .string()
    .min(5, { message: "Title must be at least 5 characters." }),
  subject: z.string().min(1, { message: "Please select a subject." }),
  classLevel: z.string().min(1, { message: "Please select a class level." }),
  mode: z.string().min(1, { message: "Please select a mode." }),
  tuitionType: z
    .string()
    .min(1, { message: "Please select a tuition type." }),
  location: z.string().min(1, { message: "Location is required." }),
  maxStudents: z
    .coerce.number()
    .min(1, { message: "At least 1 student." })
    .max(100, { message: "At most 100 students." }),
  monthlyFee: z
    .coerce.number()
    .min(500, { message: "Monthly fee must be at least 500." }),
  daysPerWeek: z
    .coerce.number()
    .min(1, { message: "At least 1 day per week." })
    .max(7, { message: "At most 7 days per week." }),
  classDays: z
    .array(z.string())
    .min(1, { message: "Select at least one class day." }),
  startTime: z
    .string()
    .min(1, { message: "Class start time is required." }),
  endTime: z.string().min(1, { message: "Class end time is required." }),
  description: z
    .string()
    .min(20, { message: "Description must be at least 20 characters." }),
  bannerImage: z.string().url({ message: "Enter a valid image URL." }),
})

export type PostTuitionValues = z.infer<typeof postTuitionSchema>
