import { createElement } from "@lwc/engine-dom";
import ProductById from "c/productById";

jest.mock(
  "@salesforce/apex/ProductController.getProductById",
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

import getOneProduct from "@salesforce/apex/ProductController.getProductById";

describe("c-product-by-id", () => {
  afterEach(() => {
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }

    jest.clearAllMocks();
  });

  it("creates the component", () => {
    const element = createElement("c-product-by-id", {
      is: ProductById
    });
    element.recordId = "01t000000000001AAA";
    document.body.appendChild(element);

    expect(element).not.toBeNull();
  });

  it("receives a product from Apex", async () => {
    const element = createElement("c-product-by-id", {
      is: ProductById
    });
    element.recordId = "01t000000000001AAA";
    document.body.appendChild(element);

    const mockProduct = {
      Id: "01t9H000008Fg91QAC",
      Name: "Test Inverter",
      ProductCode: "GC1060",
      Family: "Inverter"
    };

    getOneProduct.emit(mockProduct);

    await Promise.resolve();
    expect(element.shadowRoot.textContent).toContain("Test Inverter");

    // Rendering assertions will be added after reviewing productById.html.
  });

  it("handles an Apex wire error", async () => {
    const element = createElement("c-product-by-id", {
      is: ProductById
    });

    element.recordId = "01t000000000001AAA";

    document.body.appendChild(element);

    getOneProduct.error({
      message: "Unable to retrieve product"
    });

    await Promise.resolve();

    // Rendering assertions will be added after reviewing productById.html.
    expect(element.shadowRoot.textContent).not.toContain("Test Inverter");
  });
});
