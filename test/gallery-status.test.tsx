import { act, fireEvent, render } from "@testing-library/react";
import { observeGalleryStatus } from "../examples/gallery-status";
import { LazyImageGallery } from "../src";

test("counts current playground tiles across view changes and retries", async () => {
  const local = { title: "Local", images: ["/one.jpg"] };
  const remote = { title: "Remote", images: ["/two.jpg"] };
  const full = <LazyImageGallery items={[local, remote]} />;
  const small = <LazyImageGallery items={[local]} />;
  const { container, rerender, unmount } = render(full);
  const output = document.createElement("output");
  observeGalleryStatus(container, output);
  const images = container.querySelectorAll(".mlli-image");
  fireEvent.load(images[0]);
  fireEvent.error(images[1]);
  await act(async () => {
    rerender(small);
    rerender(full);
  });
  expect(output.textContent).toBe("1 loaded, 1 failed");

  fireEvent.click(container.querySelector(".mlli-retry")!);
  await Promise.resolve();
  expect(output.textContent).toBe("1 loaded, 0 failed");
  fireEvent.load(container.querySelectorAll(".mlli-image")[1]);
  await Promise.resolve();
  expect(output.textContent).toBe("2 loaded, 0 failed");

  rerender(small);
  await Promise.resolve();
  expect(output.textContent).toBe("1 loaded, 0 failed");
  unmount();
  await Promise.resolve();
  expect(output.textContent).toBe("0 loaded, 0 failed");
});
