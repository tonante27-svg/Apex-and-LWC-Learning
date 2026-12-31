import { createElement } from "@lwc/engine-dom";
import Datatabledemo from "c/datatabledemo";

jest.mock(
  "@salesforce/apex/AccountService.listAccounts",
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

import ListAccounts from "@salesforce/apex/AccountService.listAccounts";

describe("c-datatabledemo", () => {
  const mockAccounts = [
    {
      Id: "001000000000001AAA",
      Name: "Acme Corporation",
      Industry: "Technology",
      Phone: "555-1111",
      Type: "Customer"
    },
    {
      Id: "001000000000002AAA",
      Name: "Global Media",
      Industry: "Education",
      Phone: "555-2222",
      Type: "Prospect"
    }
  ];

  afterEach(() => {
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }
    jest.clearAllMocks();
  });

  it("displays Accounts received from the Apex wire", async () => {
    const element = createElement("c-datatabledemo", {
      is: Datatabledemo
    });

    document.body.appendChild(element);

    ListAccounts.emit(mockAccounts);

    await Promise.resolve();

    const datatable = element.shadowRoot.querySelector("lightning-datatable");

    expect(datatable).not.toBeNull();
    expect(datatable.data).toHaveLength(2);
    expect(datatable.data[0].Name).toBe("Acme Corporation");
    expect(datatable.data[1].Name).toBe("Global Media");
  });

  it("displays an error when the Apex wire fails", async () => {
    const element = createElement("c-datatabledemo", {
      is: Datatabledemo
    });

    document.body.appendChild(element);

    ListAccounts.error({
      message: "Unable to retrieve Accounts"
    });

    await Promise.resolve();

    const errorElement = element.shadowRoot.querySelector('[role="alert"]');

    expect(errorElement).not.toBeNull();
    expect(errorElement.textContent).toContain("Unable to retrieve Accounts");
  });
});
