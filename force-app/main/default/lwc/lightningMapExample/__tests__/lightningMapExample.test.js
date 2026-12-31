import { createElement } from "@lwc/engine-dom";
import LightningMapExample from "c/lightningMapExample";

jest.mock(
  "@salesforce/apex/DataTableController.getAccountList",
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

import getAccountList from "@salesforce/apex/DataTableController.getAccountList";

describe("c-lightning-map-example", () => {
  afterEach(() => {
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }
    jest.clearAllMocks();
  });

  it("receives account data from Apex and displays map markers", async () => {
    const element = createElement("c-lightning-map-example", {
      is: LightningMapExample
    });

    document.body.appendChild(element);

    const mockAccounts = [
      {
        Id: "001000000000001AAA",
        Name: "Test Account",
        ShippingStreet: "100 Main Street",
        ShippingCity: "Chicago",
        ShippingState: "IL",
        ShippingCountry: "USA",
        ShippingPostalCode: "60601",
        Description: "Test account location"
      }
    ];

    getAccountList.emit(mockAccounts);

    await Promise.resolve();

    const map = element.shadowRoot.querySelector("lightning-map");

    expect(map).not.toBeNull();
    expect(map.mapMarkers).toEqual([
      {
        location: {
          Street: "100 Main Street",
          City: "Chicago",
          State: "IL",
          Country: "USA",
          PostalCode: "60601"
        },
        value: "Test Account",
        title: "Test Account",
        description: "Test account location",
        icon: "standard:account"
      }
    ]);
  });
});
