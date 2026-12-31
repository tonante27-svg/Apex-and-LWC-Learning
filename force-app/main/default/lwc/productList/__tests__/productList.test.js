import { createElement } from "@lwc/engine-dom";
import ProductList from "c/productList";

jest.mock(
  "@salesforce/apex/ProductController.getProducts",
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

import getProducts from "@salesforce/apex/ProductController.getProducts";

describe("c-product-list", () => {
  afterEach(() => {
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }

    jest.clearAllMocks();
  });

  it("displays products returned by Apex", async () => {
    const element = createElement("c-product-list", {
      is: ProductList
    });

    document.body.appendChild(element);

    const mockProducts = [
      {
        Id: "a00123456789001",
        Name: "Test Inverter",
        ProductCode: "GC1060",
        Family: "Inverter"
      },
      {
        Id: "a00123456789002",
        Name: "Test Battery",
        ProductCode: "BAT100",
        Family: "Battery"
      }
    ];

    getProducts.emit(mockProducts);

    await Promise.resolve();

    expect(element.shadowRoot.textContent).toContain("Test Inverter");
    expect(element.shadowRoot.textContent).toContain("GC1060");
    expect(element.shadowRoot.textContent).toContain("Test Battery");
    expect(element.shadowRoot.textContent).toContain("BAT100");
  });

  it("handles an Apex wire error", async () => {
    const element = createElement("c-product-list", {
      is: ProductList
    });

    document.body.appendChild(element);

    getProducts.error({
      message: "Unable to retrieve products"
    });

    await Promise.resolve();

    // Verify the component does not display products after an error.
    expect(element.shadowRoot.textContent).not.toContain("Test Inverter");
  });
});
