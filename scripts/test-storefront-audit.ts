import assert from "node:assert/strict";
import { categorySeoFromTree } from "../lib/category-metadata";
import { categoryDescriptionCopy } from "../lib/category-copy";
import { searchQueryRegex } from "../backend/src/services/search.service";
import type { StorefrontCategoryNode } from "../src/services/categories";

const men: StorefrontCategoryNode = {
  id: "men", name: "Men", slug: "men", description: "", metaTitle: "man", metaDescription: "Men",
  parent: null, ancestors: [], level: 0, images: [], isActive: true, sortOrder: 0, children: [],
};
const seo = categorySeoFromTree([men], "/men");
assert.match(seo.title, /Men's Innerwear/);
assert.ok((seo.description || "").length > 40);
assert.equal(categorySeoFromTree([{ ...men, metaTitle: "Men's Edit", metaDescription: "Our editor's latest picks." }], "/men").title, "Men's Edit", "Custom short admin titles must survive");
const badCopy = "<p>The Women’s Side Support Full Coverage Bra combines cotton and support.</p>";
assert.doesNotMatch(categoryDescriptionCopy(badCopy, "/men"), /Women's|Women’s/);
assert.equal(categoryDescriptionCopy(badCopy, "/women/bra"), badCopy);
assert.equal(categoryDescriptionCopy("<p>Men's trunks in cotton.</p>", "/men/trunks"), "<p>Men's trunks in cotton.</p>");
const bra = searchQueryRegex("bra");
assert.ok(bra.test("Black seamless bra"));
assert.ok(bra.test("Sports Bras"));
assert.ok(!bra.test("Vibrant men's briefs"), "bra must not match the middle of vibrant");
assert.ok(!bra.test("Brand new men's trunks"), "bra must not match brand");
assert.ok(searchQueryRegex("c++").test("C++ collection"), "Search input remains literal");
assert.ok(!searchQueryRegex("a.b").test("axb"), "Regex metacharacters must be escaped");
console.log("PASS: category SEO/admin precedence, men's copy guard and search token boundaries");
