import { createElement } from "@lwc/engine-dom";
import DataTableComponent from "c/dataTableComponent";

jest.mock(
  "@salesforce/apex/DataTableController.getContactList",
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

import getContactList from "@salesforce/apex/DataTableController.getContactList";

// Attach the Apex wire test adapter to the mocked Apex method.
//const getContactListAdapter = createApexTestWireAdapter(getContactList);

describe("c-data-table-component", () => {
  afterEach(() => {
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }
  });

  it("displays Contacts returned by the Apex wire method", async () => {
    // Arrange
    const element = createElement("c-data-table-component", {
      is: DataTableComponent
    });

    document.body.appendChild(element);

    const mockContacts = [
      {
        Id: "003000000000001AAA",
        Name: "John Smith",
        Phone: "555-111-2222",
        Title: "Developer",
        Email: "john@example.com",
        AccountId: "001000000000001AAA",
        Account: {
          Name: "ABC Corporation"
        }
      },
      {
        Id: "003000000000002AAA",
        Name: "Jane Doe",
        Phone: "555-333-4444",
        Title: "Manager",
        Email: "jane@example.com",
        AccountId: null
      }
    ];

    // Act: simulate the Apex wire returning Contact records.
    expect(typeof getContactList.emit).toBe("function");
    getContactList.emit(mockContacts);

    // Allow the LWC to process the wire response.
    await Promise.resolve();

    // Assert
    const datatable = element.shadowRoot.querySelector("lightning-datatable");

    expect(datatable).not.toBeNull();
    expect(datatable.data).toHaveLength(2);

    expect(datatable.data[0].Name).toBe("John Smith");
    expect(datatable.data[0].AccountName).toBe("ABC Corporation");
    expect(datatable.data[0].contactIcon).toBe("standard:contact");
    expect(datatable.data[0].accountIcon).toBe("standard:account");

    expect(datatable.data[1].Name).toBe("Jane Doe");
    expect(datatable.data[1].AccountName).toBeUndefined();
  });
});
