import { rgbaOffset, KernelDitherer } from "./utils.js";

const xDots = 2,
    yDots = 4;

const ditherers = [
    // [0] Floyd-Steinberg
    new KernelDitherer(
        [1, 0],
        [
            [0, 0, 7],
            [3, 5, 1],
        ],
        16
    ),

    // [1] Stucki
    new KernelDitherer(
        [2, 0],
        [
            [0, 0, 0, 8, 4],
            [2, 4, 8, 4, 2],
            [1, 2, 4, 2, 1],
        ],
        42
    ),

    // [2] Atkinson
    new KernelDitherer(
        [1, 0],
        [
            [0, 0, 1, 1],
            [1, 1, 1, 0],
            [0, 1, 0, 0],
        ],
        8
    ),

    // [3] Threshold
    new KernelDitherer([0, 0], [], 1),
];

export interface RenderOptions {
    mode?: number;
    threshold?: number;
    width?: number;
    height?: number;
    invert?: boolean;
}

export async function renderAsciiArt(
    image: HTMLImageElement,
    options: RenderOptions = {}
): Promise<string> {
    const {
        mode = 0,
        threshold = 128,
        width = 100,
        height,
        invert = false,
    } = options;

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d")!;
    const heightCalculated = Math.ceil(
        (width * xDots * (image.height / image.width)) / yDots
    );

    canvas.width = width * xDots;
    canvas.height = (height || heightCalculated) * yDots;

    // Fill the canvas with white
    context.globalCompositeOperation = "source-over";
    context.fillStyle = "white";
    context.fillRect(0, 0, canvas.width, canvas.height);

    // Draw the image as greyscale
    context.globalCompositeOperation = "luminosity";
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    const ditherer = ditherers[mode];
    const greyPixels = context.getImageData(0, 0, canvas.width, canvas.height);
    const ditheredPixels = ditherer.dither(greyPixels, threshold);
    const targetValue = invert ? 255 : 0;

    const asciiText: string[] = [];

    for (let y = 0; y < canvas.height; y += yDots) {
        const line: number[] = [];
        for (let x = 0; x < canvas.width; x += xDots) {
            line.push(
                10240 +
                    (+(
                        ditheredPixels.data.at(
                            rgbaOffset(x + 1, y + 3, canvas.width)
                        ) === targetValue
                    ) <<
                        7) +
                    (+(
                        ditheredPixels.data.at(
                            rgbaOffset(x + 0, y + 3, canvas.width)
                        ) === targetValue
                    ) <<
                        6) +
                    (+(
                        ditheredPixels.data.at(
                            rgbaOffset(x + 1, y + 2, canvas.width)
                        ) === targetValue
                    ) <<
                        5) +
                    (+(
                        ditheredPixels.data.at(
                            rgbaOffset(x + 1, y + 1, canvas.width)
                        ) === targetValue
                    ) <<
                        4) +
                    (+(
                        ditheredPixels.data.at(
                            rgbaOffset(x + 1, y + 0, canvas.width)
                        ) === targetValue
                    ) <<
                        3) +
                    (+(
                        ditheredPixels.data.at(
                            rgbaOffset(x + 0, y + 2, canvas.width)
                        ) === targetValue
                    ) <<
                        2) +
                    (+(
                        ditheredPixels.data.at(
                            rgbaOffset(x + 0, y + 1, canvas.width)
                        ) === targetValue
                    ) <<
                        1) +
                    (+(
                        ditheredPixels.data.at(
                            rgbaOffset(x + 0, y + 0, canvas.width)
                        ) === targetValue
                    ) <<
                        0)
            );
        }
        asciiText.push(String.fromCharCode.apply(String, line));
    }

    return asciiText.join("\n");
}
