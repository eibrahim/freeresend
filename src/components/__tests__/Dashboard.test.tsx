import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import Dashboard from "../Dashboard";

jest.mock("../../contexts/AuthContext", () => ({
  useAuth: () => ({ user: { id: "1", email: "owner@example.com" }, logout: jest.fn() }),
}));
jest.mock("../DomainsTab", () => function DomainsTab() { return null; });
jest.mock("../ApiKeysTab", () => function ApiKeysTab() { return null; });
jest.mock("../EmailLogsTab", () => function EmailLogsTab() { return null; });

describe("Dashboard waitlist download", () => {
  const click = jest.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

  beforeEach(() => {
    localStorage.setItem("auth_token", "token-1");
    URL.createObjectURL = jest.fn(() => "blob:waitlist");
    URL.revokeObjectURL = jest.fn();
    window.alert = jest.fn();
    click.mockClear();
  });

  it("downloads the CSV with the signed-in token", async () => {
    const blob = new Blob(["a,b"]);
    global.fetch = jest.fn().mockResolvedValue({ ok: true, blob: async () => blob });

    render(<Dashboard />);
    fireEvent.click(screen.getByRole("button", { name: "Download waitlist" }));

    await waitFor(() => expect(click).toHaveBeenCalledTimes(1));
    expect(global.fetch).toHaveBeenCalledWith("/api/waitlist/export", {
      headers: { Authorization: "Bearer token-1" },
    });
    expect(URL.createObjectURL).toHaveBeenCalledWith(blob);
    const link = click.mock.contexts[0] as HTMLAnchorElement;
    expect(link.href).toBe("blob:waitlist");
    expect(link.download).toBe("waitlist.csv");
    expect(window.alert).not.toHaveBeenCalled();
  });

  it("shows the server's reason when the download is refused", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 403,
      json: async () => ({ error: "Admin access required" }),
    });

    render(<Dashboard />);
    fireEvent.click(screen.getByRole("button", { name: "Download waitlist" }));

    await waitFor(() => expect(window.alert).toHaveBeenCalledWith("Admin access required"));
    expect(click).not.toHaveBeenCalled();
  });
});
