import { initializeSitePwa } from "../site/pwa";

test("only intercepts prompts with an install button and preserves installation status", async () => {
  const config = { enabled: false, appName: "Test" };
  const installEvent = () =>
    new Event("beforeinstallprompt", { cancelable: true });
  initializeSitePwa(config);
  expect(window.dispatchEvent(installEvent())).toBe(true);

  document.body.innerHTML =
    "<button data-pwa-install hidden>Install</button><output data-pwa-status></output>";
  initializeSitePwa(config);
  const event = installEvent();
  const opened = Promise.resolve();
  event.prompt = jest.fn(() => opened);
  event.userChoice = Promise.resolve({ outcome: "accepted" });
  expect(window.dispatchEvent(event)).toBe(false);
  const button = document.querySelector("[data-pwa-install]");
  expect(button.hidden).toBe(false);
  button.click();
  button.click();
  expect(event.prompt).toHaveBeenCalledTimes(1);
  await opened;
  window.dispatchEvent(new Event("appinstalled"));
  await event.userChoice;
  expect(button.hidden).toBe(true);
  expect(document.querySelector("[data-pwa-status]").textContent).toBe(
    "Test was installed.",
  );
});
