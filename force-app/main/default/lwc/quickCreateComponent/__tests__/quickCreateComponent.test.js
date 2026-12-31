import { createElement } from "@lwc/engine-dom";
import QuickCreateComponent from "c/quickCreateComponent";

jest.mock(
  "@salesforce/apex/MetadataRetreiver.getMetadataObjectRecords",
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

import getMetadataRecords from "@salesforce/apex/MetadataRetreiver.getMetadataObjectRecords";

describe("c-quick-create-component", () => {
  afterEach(() => {
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }
    jest.clearAllMocks();
  });

  it("renders the record form when metadata is returned", async () => {
    const element = createElement("c-quick-create-component", {
      is: QuickCreateComponent
    });

    document.body.appendChild(element);

    const mockMetadata = [
      {
        ObjectAPIName__r: {
          QualifiedApiName: "Case"
        },
        FieldAPIName__r: {
          QualifiedApiName: "Subject"
        }
      },
      {
        ObjectAPIName__r: {
          QualifiedApiName: "Case"
        },
        FieldAPIName__r: {
          QualifiedApiName: "Status"
        }
      },
      {
        ObjectAPIName__r: {
          QualifiedApiName: "Case"
        },
        FieldAPIName__r: {
          QualifiedApiName: "Description"
        }
      }
    ];

    getMetadataRecords.emit(mockMetadata);

    await Promise.resolve();

    const recordForm = element.shadowRoot.querySelector(
      "lightning-record-form"
    );

    expect(recordForm).not.toBeNull();
    expect(recordForm.objectApiName).toBe("Case");
    expect(recordForm.fields).toEqual(["Subject", "Status", "Description"]);
  });

  it("displays the warning when no metadata is returned", async () => {
    const element = createElement("c-quick-create-component", {
      is: QuickCreateComponent
    });

    document.body.appendChild(element);

    getMetadataRecords.emit([]);

    await Promise.resolve();

    const warning = element.shadowRoot.querySelector("p");

    expect(warning).not.toBeNull();
    expect(warning.textContent).toContain("No Metadata was configured");

    const recordForm = element.shadowRoot.querySelector(
      "lightning-record-form"
    );

    expect(recordForm).toBeNull();
  });

  it("handles an Apex wire error", async () => {
    const element = createElement("c-quick-create-component", {
      is: QuickCreateComponent
    });

    document.body.appendChild(element);

    getMetadataRecords.error({
      body: {
        message: "Unable to retrieve metadata"
      }
    });

    await Promise.resolve();

    const warning = element.shadowRoot.querySelector("p");

    expect(warning).not.toBeNull();
    expect(warning.textContent).toContain("No Metadata was configured");
  });
});
