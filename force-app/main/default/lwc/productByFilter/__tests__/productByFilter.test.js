import { createElement } from "@lwc/engine-dom";
import ProductByFilter from "c/productByFilter";

jest.mock(
  "@salesforce/apex/ProductController.getProductsByFilters",
  () => {
    const {
      createApexTestWireAdapter
    } = require("@salesforce/wire-service-jest-util");
    return {
      default: createApexTestWireAdapter(jest.fn())
    };
  },
  { virtual: true }
);

import getProducts from "@salesforce/apex/ProductController.getProductsByFilters";

describe("c-product-by-filter", () => {
  afterEach(() => {
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }
    jest.clearAllMocks();
  });

  it("displays products returned by the Apex wire", async () => {
    const element = createElement("c-product-by-filter", {
      is: ProductByFilter
    });

    document.body.appendChild(element);

    const mockProducts = [
      {
        Id: "a00123456789001",
        Name: "Test Inverter",
        ProductCode: "GC1060",
        Family: "Inverter"
      }
    ];

    getProducts.emit(mockProducts);

    await Promise.resolve();

    // const productElement = element.shadowRoot.querySelector("div[key]");

    expect(element.shadowRoot.textContent).toContain("Test Inverter");
    expect(element.shadowRoot.textContent).toContain("GC1060");
    expect(element.shadowRoot.textContent).toContain("Inverter");
  });
});
