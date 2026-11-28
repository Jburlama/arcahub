// Static export cannot prerender pages for ids created at runtime, so ids go in the query string.
export const projectHref = (id: string) => `/student/project?id=${encodeURIComponent(id)}`;
export const institutionHref = (id: string) => `/student/institution?id=${encodeURIComponent(id)}`;
