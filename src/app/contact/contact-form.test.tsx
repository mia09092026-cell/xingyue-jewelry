import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ContactPage from "./page";

function fillRequiredInquiryFields() {
  fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Avery Chen" } });
  fireEvent.change(screen.getByLabelText("Company"), { target: { value: "Luna Jewelry" } });
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: "avery@example.com" } });
  fireEvent.change(screen.getByLabelText("WhatsApp / Phone"), { target: { value: "+1 555 0100" } });
  fireEvent.change(screen.getByLabelText("Product Interest"), { target: { value: "Tennis jewelry" } });
  fireEvent.change(screen.getByLabelText("Target Quantity or Range"), { target: { value: "Project estimate" } });
  fireEvent.change(screen.getByLabelText("Country"), { target: { value: "United States" } });
  fireEvent.change(screen.getByLabelText("Custom Requirement"), { target: { value: "Private label packaging" } });
  fireEvent.change(screen.getByLabelText("Message"), { target: { value: "Looking for a project discussion." } });
  fireEvent.click(screen.getByRole("checkbox", { name: /agree that Zarivelle/i }));
}

describe("Contact inquiry page form", () => {
  beforeEach(() => vi.restoreAllMocks());
  afterEach(() => vi.unstubAllGlobals());

  it("renders the five required fields and the optional detail fields", () => {
    render(<ContactPage />);
    for (const label of ["Name", "Company", "Email", "Product Interest", "Message"]) {
      expect(screen.getByLabelText(label)).toBeRequired();
    }
    for (const label of ["WhatsApp / Phone", "Country", "Target Quantity or Range", "Custom Requirement"]) {
      expect(screen.getByLabelText(label)).not.toBeRequired();
    }
    for (const removedLabel of ["Business Type", "Target Market", "Reference Image / Design", "Material", "Stone", "Expected Timing"]) {
      expect(screen.queryByLabelText(removedLabel)).not.toBeInTheDocument();
    }
    expect(screen.getByRole("checkbox", { name: /agree that Zarivelle/i })).not.toBeChecked();
    expect(screen.getByRole("button", { name: /Submit Inquiry/i })).toBeInTheDocument();
    expect(document.querySelector('input[name="website"]')).toHaveAttribute("tabindex", "-1");
  });

  it("submits explicit payload fields and shows a success response", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true, reference: "XY-20260628-AB12" }) });
    vi.stubGlobal("fetch", fetchMock);
    render(<ContactPage />);
    fillRequiredInquiryFields();
    fireEvent.click(screen.getByRole("button", { name: /Submit Inquiry/i }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const body = JSON.parse(fetchMock.mock.calls[0][1].body as string);
    expect(body).toMatchObject({
      name: "Avery Chen",
      companyOrBrand: "Luna Jewelry",
      email: "avery@example.com",
      whatsapp: "+1 555 0100",
      destinationCountry: "United States",
      productInterest: "Tennis jewelry",
      targetQuantity: "Project estimate",
      packagingRequirements: "Private label packaging",
      consent: true,
      honeypot: "",
    });
    expect(body).not.toHaveProperty("browserInfo");
    expect(await screen.findByText("Your inquiry has been received. We'll review the project details and respond as soon as possible.")).toBeInTheDocument();
    expect(screen.getByText(/XY-20260628-AB12/i)).toBeInTheDocument();
  });

  it("fires generate_lead after a successful submit", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true, reference: "XY-20260628-AB12" }) });
    vi.stubGlobal("fetch", fetchMock);
    const gtag = vi.fn();
    vi.stubGlobal("gtag", gtag);

    render(<ContactPage />);
    fillRequiredInquiryFields();
    fireEvent.click(screen.getByRole("button", { name: /Submit Inquiry/i }));

    await waitFor(() =>
      expect(gtag).toHaveBeenCalledWith(
        "event",
        "generate_lead",
        expect.objectContaining({
          form_name: "contact_inquiry",
          page_locale: "en",
        }),
      ),
    );
  });

  it("keeps entered values and exposes server field errors", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, json: async () => ({ ok: false, code: "VALIDATION_ERROR", fieldErrors: { email: "invalid_email" } }) }));
    render(<ContactPage />);
    fillRequiredInquiryFields();
    fireEvent.click(screen.getByRole("button", { name: /Submit Inquiry/i }));
    expect(await screen.findByText("Please enter a valid email address.")).toBeInTheDocument();
    expect(screen.getByLabelText("Name")).toHaveValue("Avery Chen");
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
  });
});
