import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { PairingPlannerTool } from "@/features/pairing-planner/PairingPlannerTool";
import { PAIRING_STORAGE_KEY } from "@/lib/pairing-storage";

describe("PairingPlannerTool", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it("disables a father after he is assigned elsewhere", async () => {
    const user = userEvent.setup();
    render(<PairingPlannerTool />);

    await user.selectOptions(screen.getByLabelText("エーディンの父親"), "midir");

    const ayraSelect = screen.getByLabelText("アイラの父親");
    expect(
      within(ayraSelect).getByRole("option", {
        name: "ミデェール（割当済み）",
      }),
    ).toBeDisabled();
  });

  it("stores a versioned plan only after an edit", async () => {
    const user = userEvent.setup();
    render(<PairingPlannerTool />);

    const saveButton = screen.getByRole("button", { name: "この端末へ保存" });
    expect(saveButton).toBeDisabled();

    await user.selectOptions(screen.getByLabelText("エーディンの父親"), "azelle");
    expect(saveButton).toBeEnabled();
    await user.click(saveButton);

    const rawSave = window.localStorage.getItem(PAIRING_STORAGE_KEY);
    expect(rawSave).not.toBeNull();
    const parsedSave = JSON.parse(rawSave ?? "{}") as {
      version?: number;
      assignments?: Array<{ motherId?: string; fatherId?: string | null }>;
    };
    expect(parsedSave.version).toBe(1);
    expect(parsedSave.assignments).toHaveLength(7);
    expect(parsedSave.assignments?.[0]).toEqual({
      motherId: "aideen",
      fatherId: "azelle",
    });
    expect(screen.getByRole("status")).toHaveTextContent(
      "この端末へ保存しました。",
    );
  });
});
