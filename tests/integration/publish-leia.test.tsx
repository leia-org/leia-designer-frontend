import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { PublishLeiaButton } from "../../src/components/PublishLeiaButton";
import type { Leia } from "../../src/models/Leia";
import api from "../../src/lib/axios";
import { toast } from "react-toastify";

vi.mock("../../src/lib/axios", () => ({ default: { patch: vi.fn() } }));
vi.mock("react-toastify", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const leia = { id: "123", metadata: { name: "Example", version: "2.0.0" }, isPublished: false } as Leia;

test.each(["instructor", "advanced", undefined])("hides publication for %s", role => {
  render(<PublishLeiaButton leia={leia} role={role} onPublished={vi.fn()} />);
  expect(screen.queryByText("Publish")).toBeNull();
});

test.each([undefined, null])("allows admins to publish legacy LEIAs with isPublished=%s", value => {
  const legacy = { ...leia, isPublished: value } as unknown as Leia;
  render(<PublishLeiaButton leia={legacy} role="admin" onPublished={vi.fn()} />);
  expect(screen.getByRole("button", { name: "Publish" })).toBeTruthy();
});

test("hides publication for public LEIAs", () => {
  render(<PublishLeiaButton leia={{ ...leia, isPublished: true }} role="admin" onPublished={vi.fn()} />);
  expect(screen.queryByText("Publish")).toBeNull();
});

test("confirms the selected version, allows retry and refreshes only on success", async () => {
  const refresh = vi.fn();
  vi.mocked(api.patch).mockRejectedValueOnce(new Error("failure")).mockResolvedValueOnce({ data: {} });
  render(<PublishLeiaButton leia={leia} role="admin" onPublished={refresh} />);
  fireEvent.click(screen.getByText("Publish"));
  expect(screen.getByText(/Example/).textContent).toContain("2.0.0");
  fireEvent.click(screen.getByText("Cancel"));
  expect(api.patch).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText("Publish"));
  fireEvent.click(screen.getByText("Publish LEIA"));
  await waitFor(() => expect(toast.error).toHaveBeenCalledOnce());
  expect(refresh).not.toHaveBeenCalled();
  fireEvent.click(await screen.findByText("Publish LEIA"));
  await waitFor(() => expect(refresh).toHaveBeenCalledOnce());
  expect(api.patch).toHaveBeenCalledWith("/api/v1/leias/123/publish");
});
