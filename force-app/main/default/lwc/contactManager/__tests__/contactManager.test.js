import { createElement } from "@lwc/engine-dom";
import ContactManager from "c/contactManager";

jest.mock(
  "@salesforce/apex/ContactManager.getContactList",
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

import getContactList from "@salesforce/apex/ContactManager.getContactList";

describe("c-contact-manager", () => {
  afterEach(() => {
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }

    jest.clearAllMocks();
  });

  it("renders contacts returned by Apex", async () => {
    const element = createElement("c-contact-manager", {
      is: ContactManager
    });

    document.body.appendChild(element);

    const mockContacts = [
      {
        Id: "003000000000001AAA",
        FirstName: "John",
        LastName: "Smith",
        Email: "john@example.com",
        Account: {
          Name: "Acme Corporation"
        }
      },
      {
        Id: "003000000000002AAA",
        FirstName: "Mary",
        LastName: "Jones",
        Email: "mary@example.com",
        Account: null
      }
    ];

    getContactList.emit(mockContacts);

    await Promise.resolve();

    const datatable = element.shadowRoot.querySelector("lightning-datatable");

    expect(datatable).not.toBeNull();
    expect(datatable.data).toHaveLength(2);

    expect(datatable.data[0].AccountName).toBe("Acme Corporation");

    expect(datatable.data[1].AccountName).toBe("");
  });

  it("renders an empty contact list when Apex returns no records", async () => {
    const element = createElement("c-contact-manager", {
      is: ContactManager
    });

    document.body.appendChild(element);

    getContactList.emit([]);

    await Promise.resolve();

    const datatable = element.shadowRoot.querySelector("lightning-datatable");

    expect(datatable).not.toBeNull();
    expect(datatable.data).toEqual([]);
  });
});
