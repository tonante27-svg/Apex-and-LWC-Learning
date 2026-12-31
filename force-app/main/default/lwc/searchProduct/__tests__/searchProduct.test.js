import { createElement } from "@lwc/engine-dom";
import SearchProduct from "c/searchProduct";

describe("c-search-product", () => {
  afterEach(() => {
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }
  });

  it("inspects the modal template", () => {
    const element = createElement("c-search-product", {
      is: SearchProduct
    });

    document.body.appendChild(element);
    const tags = [...element.shadowRoot.querySelectorAll("*")].map(
      (el) => el.tagName
    );
    console.log(
      "Shadow root elements:",
      [...element.shadowRoot.querySelectorAll("*")].map((el) => el.tagName)
    );
    console.log(
      "Modal element:",
      element.shadowRoot.querySelector("lightning-modal-header")
    );
    expect(tags).toContain("LIGHTNING-BUTTON");
  });
  it("exposes the content property", () => {
    const element = createElement("c-search-product", {
      is: SearchProduct
    });

    element.content = "Search for products";

    document.body.appendChild(element);

    expect(element.content).toBe("Search for products");
  });

  it("dispatches close event with cancel when handleCancel is called", () => {
    const element = createElement("c-search-product", {
      is: SearchProduct
    });

    const handler = jest.fn();
    element.addEventListener("close", handler);

    document.body.appendChild(element);
    const buttons = [
      ...element.shadowRoot.querySelectorAll("lightning-button")
    ];
    const cancelButton = buttons[0];
    // console.log(
    //   "Button details:",
    //   buttons.map((button) => ({
    //     label: button.label,
    //     attributes: [...button.attributes].map((attribute) => [
    //       attribute.name,
    //       attribute.value
    //     ])
    //   }))
    // );
    // const cancelButton = element.shadowRoot.querySelector(
    //   'lightning-button[label="Cancel"]'
    // );

    expect(cancelButton).not.toBeNull();
    cancelButton.click();

    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler.mock.calls[0][0].detail).toBe("cancel");
  });

  it("dispatches close event with ok when Save is clicked", () => {
    const element = createElement("c-search-product", {
      is: SearchProduct
    });

    const handler = jest.fn();
    element.addEventListener("close", handler);

    document.body.appendChild(element);
    const buttons = [
      ...element.shadowRoot.querySelectorAll("lightning-button")
    ];

    const saveButton = buttons[1];

    // const saveButton = element.shadowRoot.querySelector(
    //   'lightning-button[label="Save"]'
    // );

    //saveButton.click();
    expect(saveButton).not.toBeNull();
    saveButton.click();
    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler.mock.calls[0][0].detail).toBe("ok");
  });
});
