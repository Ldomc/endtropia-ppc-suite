// Endtropia Hub — Mirakl -> Shared Re-Export Reference Equality Tests
// Ensures moving canonical helpers to shared/ preserves identical bindings for Mirakl, Idealo & UI callers

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as miraklPricing from "./pricing.ts";
import * as sharedPricing from "../shared/pricing.ts";
import * as miraklEan from "./eanWaterfall.ts";
import * as sharedEan from "../shared/eanWaterfall.ts";
import * as miraklCategories from "./categoryTree.ts";
import * as sharedCategories from "../shared/categoryTree.ts";
import * as miraklHelpers from "./offerHelpers.ts";
import * as sharedHelpers from "../shared/offerHelpers.ts";
import * as miraklCsvBuilder from "./csvBuilder.ts";

describe("mirakl/* -> shared/* re-export integrity", () => {
  it("re-exports identical pricing bindings", () => {
    assert.strictEqual(miraklPricing.calculateOfferPrice, sharedPricing.calculateOfferPrice);
  });

  it("re-exports identical eanWaterfall bindings", () => {
    assert.strictEqual(miraklEan.EAN_BARCODE_REGEX, sharedEan.EAN_BARCODE_REGEX);
    assert.strictEqual(miraklEan.sanitizeBarcode, sharedEan.sanitizeBarcode);
    assert.strictEqual(miraklEan.isValidBarcode, sharedEan.isValidBarcode);
    assert.strictEqual(miraklEan.resolveOfferEan, sharedEan.resolveOfferEan);
  });

  it("re-exports identical categoryTree bindings", () => {
    assert.strictEqual(miraklCategories.buildCategoryHierarchyIndex, sharedCategories.buildCategoryHierarchyIndex);
    assert.strictEqual(miraklCategories.getProductCategoryLayers, sharedCategories.getProductCategoryLayers);
    assert.strictEqual(miraklCategories.formatCategoryBreadcrumb, sharedCategories.formatCategoryBreadcrumb);
  });

  it("re-exports identical offerHelpers bindings via both offerHelpers and csvBuilder", () => {
    assert.strictEqual(miraklHelpers.escapeCsvField, sharedHelpers.escapeCsvField);
    assert.strictEqual(miraklHelpers.findMiraklConditionMapping, sharedHelpers.findMiraklConditionMapping);
    assert.strictEqual(miraklHelpers.resolveConditionStateCode, sharedHelpers.resolveConditionStateCode);
    assert.strictEqual(miraklHelpers.resolveCategoryMarkupPct, sharedHelpers.resolveCategoryMarkupPct);
    assert.strictEqual(miraklHelpers.isProductInCategoryFilter, sharedHelpers.isProductInCategoryFilter);
    assert.strictEqual(miraklHelpers.resolveMiraklVatRate, sharedHelpers.resolveMiraklVatRate);
    assert.strictEqual(miraklHelpers.resolveMiraklOfferPricing, sharedHelpers.resolveMiraklOfferPricing);

    assert.strictEqual(miraklCsvBuilder.escapeCsvField, sharedHelpers.escapeCsvField);
    assert.strictEqual(miraklCsvBuilder.isProductInCategoryFilter, sharedHelpers.isProductInCategoryFilter);
    assert.strictEqual(miraklCsvBuilder.resolveCategoryMarkupPct, sharedHelpers.resolveCategoryMarkupPct);
    assert.strictEqual(miraklCsvBuilder.resolveConditionStateCode, sharedHelpers.resolveConditionStateCode);
    assert.strictEqual(miraklCsvBuilder.resolveMiraklOfferPricing, sharedHelpers.resolveMiraklOfferPricing);
    assert.strictEqual(miraklCsvBuilder.resolveMiraklVatRate, sharedHelpers.resolveMiraklVatRate);
  });
});
