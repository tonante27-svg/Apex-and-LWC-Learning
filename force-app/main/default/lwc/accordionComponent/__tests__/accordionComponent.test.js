import { createElement } from "@lwc/engine-dom";
import AccordionComponent from "c/accordionComponent";

jest.mock(
  "@salesforce/apex/AccordionController.getContacts",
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

import getContacts from "@salesforce/apex/AccordionController.getContacts";

describe("c-accordion-component", () => {
  afterEach(() => {
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }

    jest.clearAllMocks();
  });

  it("renders contacts returned by Apex", async () => {
    // Arrange
    const element = createElement("c-accordion-component", {
      is: AccordionComponent
    });

    document.body.appendChild(element);

    const mockContacts = [
      {
        Id: "003000000000001AAA",
        Name: "John Smith",
        MailingStreet: "123 Main Street",
        MailingCity: "Chicago",
        MailingPostalCode: "60601",
        MailingState: "Illinois",
        MailingCountry: "United States"
      },
      {
        Id: "003000000000002AAA",
        Name: "Mary Jones",
        MailingStreet: "456 Oak Avenue",
        MailingCity: "Naperville",
        MailingPostalCode: "60540",
        MailingState: "Illinois",
        MailingCountry: "United States"
      }
    ];

    // Act
    getContacts.emit(mockContacts);

    await Promise.resolve();

    // Assert
    const sections = element.shadowRoot.querySelectorAll(
      "lightning-accordion-section"
    );

    expect(sections).toHaveLength(2);
    expect(sections[0].label).toBe("John Smith");
    expect(sections[1].label).toBe("Mary Jones");

    const paragraphs = element.shadowRoot.querySelectorAll("p");

    expect(paragraphs[0].textContent).toContain("123 Main Street");
    expect(paragraphs[1].textContent).toContain("Chicago");
    expect(paragraphs[2].textContent).toContain("Illinois");
    expect(paragraphs[3].textContent).toContain("60601");
    expect(paragraphs[4].textContent).toContain("United States");
  });

  it("renders no accordion sections when Apex returns an error", async () => {
    // Arrange
    const element = createElement("c-accordion-component", {
      is: AccordionComponent
    });

    document.body.appendChild(element);

    // Act
    getContacts.error({
      body: {
        message: "Unable to retrieve contacts."
      },
      status: 500,
      statusText: "Server Error"
    });

    await Promise.resolve();

    // Assert
    const sections = element.shadowRoot.querySelectorAll(
      "lightning-accordion-section"
    );

    expect(sections).toHaveLength(0);
  });
});
