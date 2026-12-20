/** The three home films, in the order of `homeStoryCopy.*.what.films` (patient, parent, clinician). Files live in `public/media/web`; the posters are a frame from each film. */
export const FILMS = [
  { src: "/media/web/SynQ_Patient_2K.web.mp4", poster: "/media/web/SynQ_Patient_2K.poster.jpg", seconds: 15 },
  { src: "/media/web/SynQ_Parent_2K.web.mp4", poster: "/media/web/SynQ_Parent_2K.poster.jpg", seconds: 18 },
  { src: "/media/web/SynQ_Clinician_2K.web.mp4", poster: "/media/web/SynQ_Clinician_2K.poster.jpg", seconds: 15 },
] as const;

/** Date the films were published (file date); structured data needs one. */
export const FILMS_UPLOADED = "2026-11-01";
