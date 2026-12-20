const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const clientSource = fs.readFileSync(
  path.join(__dirname, "..", "js", "supabase-config.js"),
  "utf8"
);

function createClient(fetchImpl) {
  const context = {
    window: {
      FoodCourtAdminAuth: {
        getAccessToken: function () { return "admin-token"; }
      }
    },
    fetch: fetchImpl,
    localStorage: { getItem: function () { return null; } }
  };
  vm.runInNewContext(clientSource, context, { filename: "js/supabase-config.js" });
  return context.window.FC_SUPABASE;
}

test("merges custom-size menu items and creates missing sections from Supabase rows", function () {
  const client = createClient(function () { throw new Error("unexpected fetch"); });
  const brand = {
    sections: [{
      id: "pizza",
      title: { ar: "بيتزا", en: "Pizza" },
      items: [{
        id: "existing-item",
        name: { ar: "قديم", en: "Old" },
        prices: [100, 150]
      }]
    }]
  };

  client.applyMenuRowsToBrand(brand, [
    {
      id: "existing-item",
      section_id: "pizza",
      name_ar: "محدث",
      name_en: "Updated",
      prices: [110, 160],
      price_options: null,
      available: true
    },
    {
      id: "new-item",
      section_id: "feteer",
      section_title_ar: "فطير",
      section_title_en: "Feteer",
      name_ar: "فطير جبنة",
      name_en: "Cheese Feteer",
      price: null,
      prices: null,
      price_options: [{ size: "M", price: 85 }],
      available: true
    },
    {
      id: "new-item-l",
      section_id: "feteer",
      section_title_ar: "فطير",
      name_ar: "فطير مكس",
      name_en: "Mix Feteer",
      price: null,
      prices: null,
      price_options: [{ size: "M", price: 85 }, { size: "L", price: 120 }],
      available: true
    }
  ]);

  assert.equal(brand.sections.length, 2);
  assert.equal(brand.sections[1].title.ar, "فطير");
  assert.equal(brand.sections[1].title.en, "Feteer");
  assert.equal(brand.sections[1].items[0].name.ar, "فطير جبنة");
  assert.equal(brand.sections[1].items[0].price_options[0].size, "M");
  assert.equal(brand.sections[1].items[0].price_options[0].price, 85);
  assert.equal(brand.sections[1].items[1].price_options.length, 2);
  assert.equal(brand.sections[1].items[1].price_options[1].size, "L");
  assert.equal(brand.sections[1].items[1].price_options[1].price, 120);
  assert.equal(brand.sections[0].items[0].prices[0], 110);
});

test("deletes all offers through an authenticated Supabase DELETE request", async function () {
  let request;
  const client = createClient(function (url, options) {
    request = { url: url, options: options };
    return Promise.resolve({ ok: true });
  });

  assert.equal(await client.deleteAllOffers(), true);
  assert.match(request.url, /\/rest\/v1\/offers\?id=not\.is\.null$/);
  assert.equal(request.options.method, "DELETE");
  assert.equal(request.options.headers.Authorization, "Bearer admin-token");
});
