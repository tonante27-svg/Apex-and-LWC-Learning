import { createElement } from "@lwc/engine-dom";
import LwcRefreshApex from "c/lwcRefreshApex";

jest.mock(
  "@salesforce/apex/AccountController.getAccountList",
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

jest.mock(
  "@salesforce/apex/AccountController.updateAccount",
  () => ({
    default: jest.fn()
  }),
  { virtual: true }
);

jest.mock(
  "@salesforce/apex",
  () => ({
    refreshApex: jest.fn()
  }),
  { virtual: true }
);

jest.mock(
  "lightning/uiRecordApi",
  () => ({
    deleteRecord: jest.fn()
  }),
  { virtual: true }
);

import getLatestAccounts from "@salesforce/apex/AccountController.getAccountList";
import updateAccount from "@salesforce/apex/AccountController.updateAccount";
import { refreshApex } from "@salesforce/apex";
import { deleteRecord } from "lightning/uiRecordApi";

const flushPromises = () => Promise.resolve();

describe("c-lwc-refresh-apex", () => {
  const mockAccounts = [
    {
      Id: "001000000000001AAA",
      Name: "Acme Corporation",
      Phone: "555-1111",
      Industry: "Technology"
    },
    {
      Id: "001000000000002AAA",
      Name: "Global Media",
      Phone: "555-2222",
      Industry: "Media"
    }
  ];

  let element;

  beforeEach(() => {
    element = createElement("c-lwc-refresh-apex", {
      is: LwcRefreshApex
    });

    document.body.appendChild(element);
  });

  afterEach(() => {
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }

    jest.clearAllMocks();
  });

  it("displays Accounts received from the Apex wire", async () => {
    getLatestAccounts.emit(mockAccounts);

    await flushPromises();

    const datatable = element.shadowRoot.querySelector("lightning-datatable");

    expect(datatable.data).toHaveLength(2);
    expect(datatable.data[0].Name).toBe("Acme Corporation");
    expect(datatable.data[1].Name).toBe("Global Media");
  });

  it("handles an Apex wire error", async () => {
    const mockError = {
      body: { message: "Unable to retrieve Accounts" }
    };

    getLatestAccounts.error(mockError);

    await flushPromises();

    const datatable = element.shadowRoot.querySelector("lightning-datatable");

    expect(datatable.data).toEqual([]);
  });

  it("deletes the selected Account and refreshes the Apex data", async () => {
    deleteRecord.mockResolvedValue();

    getLatestAccounts.emit(mockAccounts);

    await flushPromises();

    const datatable = element.shadowRoot.querySelector("lightning-datatable");

    datatable.dispatchEvent(
      new CustomEvent("rowselection", {
        detail: {
          selectedRows: [mockAccounts[0]]
        }
      })
    );

    const buttons = element.shadowRoot.querySelectorAll("lightning-button");
    const deleteButton = buttons[0];

    deleteButton.click();

    await flushPromises();
    await flushPromises();

    expect(deleteRecord).toHaveBeenCalledWith("001000000000001AAA");

    expect(refreshApex).toHaveBeenCalledTimes(1);
    expect(refreshApex).toHaveBeenCalledWith(
      expect.objectContaining({ data: mockAccounts })
    );
  });

  it("updates the selected Account and refreshes the Apex data", async () => {
    updateAccount.mockResolvedValue();

    getLatestAccounts.emit(mockAccounts);

    await flushPromises();

    const datatable = element.shadowRoot.querySelector("lightning-datatable");

    datatable.dispatchEvent(
      new CustomEvent("rowselection", {
        detail: {
          selectedRows: [mockAccounts[1]]
        }
      })
    );

    const buttons = element.shadowRoot.querySelectorAll("lightning-button");
    const updateButton = buttons[1];

    updateButton.click();

    await flushPromises();
    await flushPromises();

    expect(updateAccount).toHaveBeenCalledWith({
      recordId: "001000000000002AAA"
    });

    expect(refreshApex).toHaveBeenCalledTimes(1);
    expect(refreshApex).toHaveBeenCalledWith(
      expect.objectContaining({ data: mockAccounts })
    );
  });
});
