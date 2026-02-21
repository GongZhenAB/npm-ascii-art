export interface RenderOptions {
    mode?: number;
    threshold?: number;
    width?: number;
    height?: number;
    invert?: boolean;
}
export declare function renderAsciiArt(image: HTMLImageElement, options?: RenderOptions): Promise<string>;
