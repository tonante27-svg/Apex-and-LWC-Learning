import { add, reduceError, callApex } from "c/ldsUtils";

describe("ldsUtils utility functions", () => {
  describe("add()", () => {
    it("adds two numbers", () => {
      expect(add(10, 20)).toBe(30);
    });

    it("converts numeric strings before adding", () => {
      expect(add("10", "20")).toBe(30);
    });
  });

  describe("reduceError()", () => {
    it("returns the message from an Apex error", () => {
      const error = {
        body: {
          message: "Something went wrong"
        }
      };

      expect(reduceError(error)).toBe("Something went wrong");
    });

    it("returns Unknown Error when no error is supplied", () => {
      expect(reduceError(null)).toBe("Unknown Error");
    });
  });

  describe("callApex()", () => {
    it("is currently an empty function", () => {
      expect(callApex()).toBeUndefined();
    });
  });
});
