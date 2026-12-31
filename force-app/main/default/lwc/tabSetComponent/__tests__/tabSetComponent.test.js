import { createElement } from "@lwc/engine-dom";
import TabSetComponent from "c/tabSetComponent";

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

describe("c-tab-set-component", () => {
  afterEach(() => {
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }

    jest.clearAllMocks();
  });
  it("renders the component and receives contacts from Apex", async () => {
    // Arrange
    const element = createElement("c-tab-set-component", {
      is: TabSetComponent
    });

    // Act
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
      },
      {
        Id: "003000000000003AAA",
        Name: "Robert Brown",
        MailingStreet: "789 Lake Drive",
        MailingCity: "Aurora",
        MailingPostalCode: "60505",
        MailingState: "Illinois",
        MailingCountry: "United States"
      }
    ];
    getContacts.emit(mockContacts);

    await Promise.resolve();

    // Assert
    const tabs = element.shadowRoot.querySelectorAll("lightning-tab");

    expect(tabs).toHaveLength(3);
    expect(tabs[0].label).toBe("John Smith");
    expect(tabs[1].label).toBe("Mary Jones");
    expect(tabs[2].label).toBe("Robert Brown");
    const paragraphs = element.shadowRoot.querySelectorAll("p");
    expect(paragraphs[0].textContent).toContain("123 Main Street");
    expect(paragraphs[1].textContent).toContain("Chicago");
  });

  it("handles an Apex error", async () => {
    // Arrange
    const element = createElement("c-tab-set-component", {
      is: TabSetComponent
    });

    document.body.appendChild(element);

    // Act
    getContacts.error({
      body: {
        message: "An error occurred while retrieving contacts."
      },
      status: 500,
      statusText: "Server Error"
    });

    await Promise.resolve();
    await Promise.resolve();

    // Assert
    const tabs = element.shadowRoot.querySelectorAll("lightning-tab");
    expect(tabs).toHaveLength(0);
  });
});
