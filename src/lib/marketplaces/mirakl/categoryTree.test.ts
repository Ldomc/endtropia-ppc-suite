// Endtropia Hub — Category Hierarchy & Commission Inheritance Tests
// Native Node.js test suite

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildCategoryHierarchyIndex, type StoreCategoryNode } from "./categoryTree.ts";
import { buildMiraklOfferCsv, resolveCategoryMarkupPct } from "./csvBuilder.ts";
import { marketplaceConfigSchema } from "./types.ts";

describe("categoryTree & hierarchical inheritance", () => {
  const defaultConfig = marketplaceConfigSchema.parse({
    condition_mappings: { Nuevo: 11, "Como nuevo": 1, Excelente: 2, Bueno: 3 },
  });

  it("applies category-specific margin differentiating new vs refurbished and picks max across multi-categories", () => {
    const categoryMargins = {
      Smartphones: { rate_new: 7, rate_refurbished: 9 },
      Accesorios: { rate_new: 15, rate_refurbished: 17 },
    };

    assert.equal(
      resolveCategoryMarkupPct({ categories: [{ id: 150, name: "Smartphones" }] }, 11, 10, categoryMargins),
      7
    );
    assert.equal(
      resolveCategoryMarkupPct({ categories: [{ id: 150, slug: "smartphones" }] }, 1, 10, categoryMargins),
      9
    );
    // Multi-category at same leaf depth picks highest conservative commission (17% over 9%)
    assert.equal(
      resolveCategoryMarkupPct(
        { categories: [{ name: "Smartphones" }, { name: "Accesorios" }] },
        1,
        10,
        categoryMargins
      ),
      17
    );
    assert.equal(
      resolveCategoryMarkupPct({ categories: [{ name: "Otros" }] }, 11, 10, categoryMargins),
      10
    );
  });

  it("inherits parent -> child category rules for commissions and filtering, letting child exceptions win", () => {
    const storeCategories: StoreCategoryNode[] = [
      { id: 109, name: "Smartphones", slug: "smartphones", parent_id: 0 },
      { id: 112, name: "Móviles Apple", slug: "moviles-apple", parent_id: 109 },
      { id: 185, name: "Móviles Samsung", slug: "moviles-samsung", parent_id: 109 },
      { id: 186, name: "Samsung Galaxy A", slug: "galaxy-a", parent_id: 185 },
      { id: 110, name: "Accesorios", slug: "accesorios", parent_id: 0 },
    ];
    const index = buildCategoryHierarchyIndex(storeCategories);
    const categoryMargins = {
      Smartphones: { rate_new: 7, rate_refurbished: 9 },
      "Móviles Apple": { rate_new: 5, rate_refurbished: 6 },
    };

    // Grandchild Samsung Galaxy A (only grandchild checked) inherits Smartphones 7%/9%
    assert.equal(
      resolveCategoryMarkupPct(
        { categories: [{ id: 186, name: "Samsung Galaxy A", slug: "galaxy-a", parent: 185 }] },
        11,
        10,
        categoryMargins,
        index
      ),
      7
    );

    // Product with BOTH parent Smartphones AND child Móviles Apple checked uses child exception (6% over 9%)
    assert.equal(
      resolveCategoryMarkupPct(
        {
          categories: [
            { id: 109, name: "Smartphones", slug: "smartphones", parent: 0 },
            { id: 112, name: "Móviles Apple", slug: "moviles-apple", parent: 109 },
          ],
        },
        1,
        10,
        categoryMargins,
        index
      ),
      6
    );

    // Filter selecting only root category "109" (Smartphones) includes grandchild Samsung Galaxy A
    const csvRes = buildMiraklOfferCsv({
      products: [
        {
          id: "p-galaxy",
          woo_product_id: 701,
          sku: "GAL-A16",
          ean: "8431234567890",
          title: "Galaxy A16",
          product_type: "simple",
          regular_price: 200,
          sale_price: null,
          stock_quantity: 5,
          stock_status: "instock",
          status: "publish",
          attributes: {
            pa_estado: "Nuevo",
            categories: [{ id: 186, name: "Samsung Galaxy A", slug: "galaxy-a", parent: 185 }],
          },
        },
      ],
      storeCategories,
      config: {
        ...defaultConfig,
        category_filter_mode: "include",
        selected_categories: ["109"],
      },
    });
    assert.equal(csvRes.rowCount, 1);
    assert.match(csvRes.csv, /GAL-A16/);
  });
});
