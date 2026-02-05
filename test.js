import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { Agent, MockAgent, setGlobalDispatcher } from "undici";
import { fetchAllPages, fetchCsvUrl } from "./utils.js";

const mockAgent = new MockAgent();
before(() => {
  setGlobalDispatcher(mockAgent);
  mockAgent.disableNetConnect();
});
after(async () => {
  await mockAgent.close();
  setGlobalDispatcher(new Agent());
});

test("fetchAllPages should return all pages of data", async () => {
  // set up first mock page of data to trigger recursive loop
  mockAgent
    .get("https://example.com")
    .intercept({ path: "test.csv?sql=doesnt+matter+limit+2+offset+0" })
    .reply(200, "col1,col2\nvalue1,value2\nvalue3,value4");

  // set up second page of data with 1 item to trigger return and exit loop
  mockAgent
    .get("https://example.com")
    .intercept({ path: "test.csv?sql=doesnt+matter+limit+2+offset+2" })
    .reply(200, "col1,col2\nvalue5,value6");

  const expected = [
    { col1: "value1", col2: "value2" },
    { col1: "value3", col2: "value4" },
    { col1: "value5", col2: "value6" },
  ];
  const data = await fetchAllPages(
    [],
    "https://example.com/test?sql=doesnt+matter",
    2,
  );

  assert.deepEqual(data, expected);
});

test("fetchCsvUrl should return JSON version of CSV", async () => {
  mockAgent
    .get("https://example.com")
    .intercept({ path: "/test.csv" })
    .reply(200, "col1,col2\nvalue1,value2\nvalue3,value4");

  const expected = [
    { col1: "value1", col2: "value2" },
    { col1: "value3", col2: "value4" },
  ];
  expected.columns = ["col1", "col2"];
  const data = await fetchCsvUrl("https://example.com/test.csv");

  assert.deepEqual(data, expected);
});
