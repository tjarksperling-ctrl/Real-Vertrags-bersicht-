/** CSS-Dateien werden von Vite eingebunden. */
declare module '*.css';
declare module '*.svg' {
  const url: string;
  export default url;
}
