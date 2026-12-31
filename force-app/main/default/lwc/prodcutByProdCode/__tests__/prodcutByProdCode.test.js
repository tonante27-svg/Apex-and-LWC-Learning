import { createElement } from "@lwc/engine-dom";
import ProdcutByProdCode from "c/prodcutByProdCode";

jest.mock(
  "@salesforce/apex/ProductController.getProductsByCode",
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

import getProducts from "@salesforce/apex/ProductController.getProductsByCode";

describe("c-prodcut-by-prod-code", () => {
  afterEach(() => {
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }

    jest.clearAllMocks();
  });

  it("renders products returned by Apex", async () => {
    // Arrange
    const element = createElement("c-prodcut-by-prod-code", {
      is: ProdcutByProdCode
    });

    document.body.appendChild(element);

    const mockProducts = [
      {
        Id: "01t000000000001AAA",
        Name: "Laptop",
        ProductCode: "GC1060",
        Family: "Hardware"
      },
      {
        Id: "01t000000000002AAA",
        Name: "Wireless Keyboard",
        ProductCode: "GC1060",
        Family: "Accessories"
      }
    ];

    // Act
    getProducts.emit(mockProducts);

    await Promise.resolve();

    // Assert
    // const productDivs = element.shadowRoot.querySelectorAll(
    //     "lightning-card div div div"
    // );

    expect(element.shadowRoot.textContent).toContain("Laptop");
    expect(element.shadowRoot.textContent).toContain("Wireless Keyboard");
    expect(element.shadowRoot.textContent).toContain("Hardware");
    expect(element.shadowRoot.textContent).toContain("Accessories");
  });

  it("renders an empty list when Apex returns no products", async () => {
    // Arrange
    const element = createElement("c-prodcut-by-prod-code", {
      is: ProdcutByProdCode
    });

    document.body.appendChild(element);

    // Act
    getProducts.emit([]);

    await Promise.resolve();

    // Assert
    expect(element.shadowRoot.textContent).not.toContain("Laptop");
    expect(element.shadowRoot.textContent).not.toContain("Wireless Keyboard");
  });

  it("displays an error message when Apex returns an error", async () => {
    // Arrange
    const element = createElement("c-prodcut-by-prod-code", {
      is: ProdcutByProdCode
    });

    document.body.appendChild(element);

    // Act
    getProducts.error({
      body: {
        message: "Unable to retrieve products."
      },
      status: 500,
      statusText: "Server Error"
    });

    await Promise.resolve();

    // Assert
    expect(element.shadowRoot.textContent).toContain(
      "Unable to load products."
    );
  });
});
