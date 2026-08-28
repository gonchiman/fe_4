import { describe, expect, it } from "vitest";

import {
  DEFAULT_COMPARISON_STATE,
  readComparisonState,
  writeComparisonState,
} from "@/domain/comparison-state";

describe("comparison URL state", () => {
  it("uses the documented example as the default", () => {
    expect(readComparisonState(new URLSearchParams())).toEqual(
      DEFAULT_COMPARISON_STATE,
    );
  });

  it("keeps only stable known IDs and removes duplicates", () => {
    const params = new URLSearchParams(
      "mother=ayra&fathers=azelle,unknown,azelle,midir",
    );

    expect(readComparisonState(params)).toEqual({
      motherId: "ayra",
      fatherIds: ["azelle", "midir"],
    });
  });

  it("serializes an empty candidate selection explicitly", () => {
    expect(
      writeComparisonState({ motherId: "aideen", fatherIds: [] }),
    ).toBe("mother=aideen&fathers=");
  });
});
