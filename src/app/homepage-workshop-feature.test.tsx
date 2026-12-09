import { act, cleanup, render, screen, within } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import LocalizedHomePage from "./[locale]/page";
import Home from "./page";

const VIDEO_SRC = "/videos/zarivelle-workshop.mp4";
const POSTER_SRC = "/images/zarivelle-workshop-poster.jpg";

let intersectionCallback: IntersectionObserverCallback | undefined;

class MockIntersectionObserver implements IntersectionObserver {
  readonly root = null;
  readonly rootMargin = "240px 0px";
  readonly scrollMargin = "0px";
  readonly thresholds = [0.1];

  constructor(callback: IntersectionObserverCallback) {
    intersectionCallback = callback;
  }

  disconnect = vi.fn();
  observe = vi.fn();
  takeRecords = vi.fn(() => []);
  unobserve = vi.fn();
}

const homeCases = [
  {
    locale: "en",
    renderPage: async () => <Home />,
    title: "Inside Our Finished Jewelry Workshop",
    copy:
      "From casting and trimming to hand assembly, finishing and final checks, see how finished jewelry is produced in our Wuzhou workshop.",
    cta: "Request Wholesale Catalog",
    href: "/contact?locale=en&source=homepage-prepare-inquiry&contactMethod=form&interest=other",
  },
  {
    locale: "es",
    renderPage: () => LocalizedHomePage({ params: Promise.resolve({ locale: "es" }) }),
    title: "Descubra cómo fabricamos joyería personalizada",
    copy:
      "Desde la fundición y el recorte hasta el ensamblaje manual, el acabado y la revisión final, vea cómo se produce la joyería terminada en nuestro taller de Wuzhou.",
    cta: "Inicie su proyecto OEM/ODM",
    href: "/es/contact?locale=es&source=homepage-prepare-inquiry&contactMethod=form&interest=other",
  },
  {
    locale: "ar",
    renderPage: () => LocalizedHomePage({ params: Promise.resolve({ locale: "ar" }) }),
    title: "شاهد كيف نصنع المجوهرات المخصصة",
    copy:
      "من السباكة والتشطيب الأولي إلى التجميع اليدوي والتشطيب والفحص النهائي، شاهد كيف تُنتج المجوهرات النهائية في ورشتنا في ووتشو.",
    cta: "ابدأ مشروع OEM/ODM الخاص بك",
    href: "/ar/contact?locale=ar&source=homepage-prepare-inquiry&contactMethod=form&interest=other",
  },
] as const;

beforeEach(() => {
  intersectionCallback = undefined;
  vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn().mockImplementation(() => ({
      matches: false,
      media: "(prefers-reduced-motion: reduce)",
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
  vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => undefined);
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  cleanup();
});

describe("homepage workshop video", () => {
  it.each(homeCases)("renders approved $locale copy, video and inquiry route", async ({
    renderPage,
    title,
    copy,
    cta,
    href,
  }) => {
    const page = await renderPage();
    const { container } = render(page as ReactElement);
    const section = container.querySelector<HTMLElement>('[data-home-section="workshop-feature"]');

    expect(section).not.toBeNull();
    expect(within(section as HTMLElement).getByRole("heading", { level: 2, name: title })).toBeInTheDocument();
    expect(within(section as HTMLElement).getByText(copy)).toBeInTheDocument();
    expect(within(section as HTMLElement).getByRole("link", { name: cta })).toHaveAttribute("href", href);

    const video = section?.querySelector("video") as HTMLVideoElement;
    expect(video).toHaveAttribute("poster", POSTER_SRC);
    expect(video).not.toHaveAttribute("src");
    expect(video.muted).toBe(true);
    expect(video.loop).toBe(true);
    expect(video.playsInline).toBe(true);
    expect(video).toHaveAttribute("preload", "none");
    expect(video).toHaveAccessibleName("Zarivelle jewelry workshop process video");
    expect(within(section as HTMLElement).getByRole("button", { name: "Play workshop video" })).toBeInTheDocument();
  });

  it("loads the lazy source and autoplays when scrolled into view", () => {
    const playSpy = vi.spyOn(HTMLMediaElement.prototype, "play");
    const { container } = render(<Home />);
    const section = container.querySelector<HTMLElement>('[data-home-section="workshop-feature"]');
    const video = section?.querySelector("video") as HTMLVideoElement;

    act(() => {
      intersectionCallback?.(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
    });

    expect(video).toHaveAttribute("src", VIDEO_SRC);
    expect(playSpy).toHaveBeenCalledTimes(1);
  });

  it("keeps the Arabic homepage RTL with the workshop video before How We Work", async () => {
    const page = await LocalizedHomePage({ params: Promise.resolve({ locale: "ar" }) });
    const { container } = render(page);

    expect(container.querySelector("main")).toHaveAttribute("dir", "rtl");
    const sections = Array.from(container.querySelectorAll<HTMLElement>("[data-home-section]")).map(
      (section) => section.dataset.homeSection,
    );
    expect(sections.indexOf("workshop-feature")).toBe(sections.indexOf("how-we-work") - 1);
  });
});
