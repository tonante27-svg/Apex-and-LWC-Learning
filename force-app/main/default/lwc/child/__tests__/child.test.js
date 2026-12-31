import { createElement } from "@lwc/engine-dom";
import Child from "c/child";

const mockGetSingleContact = require("./data/getSingleContact.json");

describe("c-child", () => {
  afterEach(() => {
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }
  });

  it("renders the Contact information passed by its parent", () => {
    // Arrange
    const element = createElement("c-child", {
      is: Child
    });

    element.contact = mockGetSingleContact;
    element.componentType = "Contact";

    // Act
    document.body.appendChild(element);

    // Assert
    const renderedText = element.shadowRoot.textContent;

    expect(renderedText).toContain("Contact");
    expect(renderedText).toContain("Amy");
    expect(renderedText).toContain("Taylor");
    expect(renderedText).toContain("amy@demo.net");
  });
});
