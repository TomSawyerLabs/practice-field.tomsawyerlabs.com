// Types for image imports built by vite-imagetools (see vite.config.ts).
// `picture` must come last in the query: `./shot.png?picture` or
// `./shot.png?w=400;800&picture`.

declare module "*?picture" {
  const picture: import("vite-imagetools").Picture;
  export default picture;
}

declare module "*&picture" {
  const picture: import("vite-imagetools").Picture;
  export default picture;
}

// One file, for a video's `poster`: `./shot.jpg?w=1280&format=webp`.
declare module "*&format=webp" {
  const url: string;
  export default url;
}
