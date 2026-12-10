import { fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AnalyticsEvents } from "./analytics-events";

describe("analytics link events", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("tracks WhatsApp clicks", () => {
    const gtag = vi.fn();
    vi.stubGlobal("gtag", gtag);
    render(<AnalyticsEvents />);

    const link = document.createElement("a");
    link.href = "https://wa.me/8613324888759";
    link.textContent = "WhatsApp";
    link.addEventListener("click", (event) => event.preventDefault());
    document.body.appendChild(link);
    fireEvent.click(link);

    expect(gtag).toHaveBeenCalledWith(
      "event",
      "whatsapp_click",
      expect.objectContaining({
        page_path: "/",
        link_text: "WhatsApp",
      }),
    );
    link.remove();
  });

  it("tracks email clicks", () => {
    const gtag = vi.fn();
    vi.stubGlobal("gtag", gtag);
    render(<AnalyticsEvents />);

    const link = document.createElement("a");
    link.href = "mailto:sales@zarivelle.com";
    link.textContent = "Email";
    link.addEventListener("click", (event) => event.preventDefault());
    document.body.appendChild(link);
    fireEvent.click(link);

    expect(gtag).toHaveBeenCalledWith(
      "event",
      "email_click",
      expect.objectContaining({
        page_path: "/",
        link_text: "Email",
      }),
    );
    link.remove();
  });
});
