/*
 * Cloudflare Worker entry module generated and invoked by Vinext.
 * Requests to /_vinext/image are processed through the Cloudflare Images binding;
 * all other HTTP requests are delegated to the Vinext App Router request handler.
 */
import {
  DEFAULT_DEVICE_SIZES,
  DEFAULT_IMAGE_SIZES,
  handleImageOptimization,
} from "vinext/server/image-optimization";
import applicationRouterHandler from "vinext/server/app-router-entry";

interface WorkerBindings {
  ASSETS: Fetcher;
  IMAGES: {
    input(stream: ReadableStream): {
      transform(options: Record<string, unknown>): {
        output(options: { format: string; quality: number }): Promise<{ response(): Response }>;
      };
    };
  };
}

interface WorkerExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

const workerModule = {
  async fetch(
    request: Request,
    bindings: WorkerBindings,
    executionContext: WorkerExecutionContext,
  ): Promise<Response> {
    const requestUrl = new URL(request.url);

    if (requestUrl.pathname === "/_vinext/image") {
      const permittedWidths = [...DEFAULT_DEVICE_SIZES, ...DEFAULT_IMAGE_SIZES];
      return handleImageOptimization(
        request,
        {
          fetchAsset: (assetPath) =>
            bindings.ASSETS.fetch(new Request(new URL(assetPath, request.url))),
          transformImage: async (imageStream, { width, format, quality }) => {
            const transformedImage = await bindings.IMAGES.input(imageStream)
              .transform(width > 0 ? { width } : {})
              .output({ format, quality });
            return transformedImage.response();
          },
        },
        permittedWidths,
      );
    }

    return applicationRouterHandler.fetch(request, bindings, executionContext);
  },
};

export default workerModule;
