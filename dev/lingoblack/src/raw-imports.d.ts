// Vitest (Vite) reads a file as a string with `?raw`. Tests only.
declare module "*?raw" {
  const content: string
  export default content
}
