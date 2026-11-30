import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import TombolKembali from "@/components/TombolKembali";

const back = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ back }),
}));

describe("TombolKembali", () => {
  it("memanggil router.back() satu kali saat diklik", () => {
    render(<TombolKembali />);
    const tombol = screen.getByRole("button", { name: /kembali/i });
    fireEvent.click(tombol);
    expect(back).toHaveBeenCalledTimes(1);
  });
});