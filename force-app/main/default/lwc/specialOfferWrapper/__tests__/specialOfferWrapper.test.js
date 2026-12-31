import { createElement } from "@lwc/engine-dom";
import SpecialOfferWrapper from "c/specialOfferWrapper";

jest.mock(
  "@salesforce/apex/WrapperClassV2.wrapperMethod",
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

import getOfferWrapper from "@salesforce/apex/WrapperClassV2.wrapperMethod";

describe("c-special-offer-wrapper", () => {
  afterEach(() => {
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }

    jest.clearAllMocks();
  });

  it("renders contacts, opportunities, and special offer", async () => {
    // Arrange
    const element = createElement("c-special-offer-wrapper", {
      is: SpecialOfferWrapper
    });

    element.recordId = "001000000000001AAA";

    // Act
    document.body.appendChild(element);

    const mockWrapper = {
      conList: [
        {
          Id: "003000000000001AAA",
          FirstName: "John",
          LastName: "Smith"
        },
        {
          Id: "003000000000002AAA",
          FirstName: "Mary",
          LastName: "Jones"
        }
      ],
      oppList: [
        {
          Id: "006000000000001AAA",
          Name: "Test Opportunity"
        }
      ],
      specialOffer: true
    };

    getOfferWrapper.emit(mockWrapper);

    await Promise.resolve();

    // Assert
    const renderedText = element.shadowRoot.textContent;

    expect(renderedText).toContain("Smith, Jones");
    expect(renderedText).toContain("Test Opportunity");
    expect(renderedText).toContain("Special Offer: true");
  });

  it("renders default values when Apex returns empty wrapper collections", async () => {
    // Arrange
    const element = createElement("c-special-offer-wrapper", {
      is: SpecialOfferWrapper
    });

    element.recordId = "001000000000001AAA";

    document.body.appendChild(element);

    // Act
    getOfferWrapper.emit({
      conList: [],
      oppList: [],
      specialOffer: false
    });

    await Promise.resolve();

    // Assert
    const renderedText = element.shadowRoot.textContent;

    expect(renderedText).not.toContain("Test Opportunity");
    expect(renderedText).toContain("Special Offer: false");
  });
});
