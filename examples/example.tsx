import type {
  GalleryItem,
  LazyImageGalleryController,
  LazyImageGalleryProps,
} from "../src";
import { mountLazyImageGallery } from "../src";
import { observeGalleryStatus } from "./gallery-status";

const placeholder =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="32" height="24"%3E%3Crect width="100%25" height="100%25" fill="%23dbeafe"/%3E%3C/svg%3E';
const fallback =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="640" height="480"%3E%3Crect width="100%25" height="100%25" fill="%23fee2e2"/%3E%3Cpath d="M220 300l70-80 55 60 40-45 75 85H180z" fill="%23b91c1c"/%3E%3C/svg%3E';

const localItem: GalleryItem = {
  id: "local-examples",
  title: "Local image examples",
  description: "Bundled images with varied aspect ratios.",
  images: [
    {
      id: "local-image-1",
      src: new URL("../images/example-1.jpg", import.meta.url).href,
      alt: "Colorful carousel horses behind a railing",
      width: 800,
      height: 800,
    },
    {
      id: "local-image-2",
      src: new URL("../images/example-2.jpg", import.meta.url).href,
      alt: "Historic textile factory building in Changzhou",
      width: 800,
      height: 931,
    },
    {
      id: "local-image-3",
      src: new URL("../images/example-3.jpg", import.meta.url).href,
      alt: "Pink flowers growing outside a weathered storefront",
      width: 800,
      height: 1274,
    },
    {
      id: "local-image-4",
      src: new URL("../images/example-4.jpg", import.meta.url).href,
      alt: "Brick walkway bordered by ivy-covered walls",
      width: 800,
      height: 576,
    },
    {
      id: "local-image-5",
      src: new URL("../images/example-5.jpg", import.meta.url).href,
      alt: "Yellow marigolds growing in a garden bed",
      width: 800,
      height: 635,
    },
    {
      id: "local-image-6",
      src: new URL("../images/example-6.jpg", import.meta.url).href,
      alt: "Colorful dried flowers in a yellow planter by a window",
      width: 800,
      height: 872,
    },
  ],
};

function createItems(sectionCount = 3, imagesPerSection = 80): GalleryItem[] {
  return Array.from({ length: sectionCount }, (_section, sectionIndex) => ({
    id: `section-${sectionIndex}`,
    title: `Collection ${sectionIndex + 1}`,
    description: `A responsive waterfall containing ${imagesPerSection} lazy-loaded images.`,
    images: Array.from({ length: imagesPerSection }, (_image, imageIndex) => {
      const id = sectionIndex * imagesPerSection + imageIndex;
      const width = 480 + (id % 4) * 80;
      const height = 320 + (id % 5) * 100;
      const src =
        imageIndex === imagesPerSection - 1
          ? `https://example.invalid/broken-${sectionIndex}.jpg`
          : `https://picsum.photos/seed/mlli-${id}/${width}/${height}`;

      if (imageIndex % 5 === 0) {
        return src;
      }

      return {
        id: `image-${id}`,
        src,
        alt: `Generated gallery example ${id + 1}`,
        width,
        height,
      };
    }),
  }));
}

function createExampleItems(
  sectionCount = 3,
  imagesPerSection = 80,
): GalleryItem[] {
  return [localItem, ...createItems(sectionCount, imagesPerSection)];
}

import "./playground.css";

const galleryElement = document.querySelector("#gallery");
const statusElement = document.querySelector("#event-status");
if (!galleryElement || !statusElement) {
  throw new Error("The gallery example target or status output is missing.");
}
observeGalleryStatus(galleryElement, statusElement);
const errorElement = document.querySelector<HTMLElement>("#gallery-error");
const galleryControls = document.querySelectorAll<HTMLButtonElement>(
  "#show-small, #show-all, #destroy",
);
const remountButton = document.querySelector<HTMLButtonElement>("#remount");
const initialItems = createExampleItems(1, 12);
let controller: LazyImageGalleryController | undefined;

function updateControls(): void {
  galleryControls.forEach((button) => {
    button.disabled = !controller;
  });
  if (remountButton) remountButton.disabled = !!controller;
}

function createGalleryProps(items: GalleryItem[]): LazyImageGalleryProps {
  return {
    items,
    minColumnWidth: "220px",
    defaultPlaceholderSrc: placeholder,
    defaultFallbackSrc: fallback,
  };
}

function mount(target: Element, items: GalleryItem[]): void {
  try {
    controller = mountLazyImageGallery(target, createGalleryProps(items));
    if (errorElement) errorElement.hidden = true;
  } catch (cause) {
    if (errorElement) {
      errorElement.hidden = false;
      errorElement.textContent =
        cause instanceof Error
          ? cause.message
          : "The gallery could not be mounted.";
    }
  }
  updateControls();
}

mount(galleryElement, initialItems);

document.querySelector("#show-small")?.addEventListener("click", () => {
  controller?.update(createGalleryProps(createExampleItems(0, 0)));
});

document.querySelector("#show-all")?.addEventListener("click", () => {
  controller?.update(createGalleryProps(initialItems));
});

document.querySelector("#destroy")?.addEventListener("click", () => {
  controller?.destroy();
  controller = undefined;
  updateControls();
});

remountButton?.addEventListener("click", () => {
  if (!controller) {
    mount(galleryElement, initialItems);
  }
});
