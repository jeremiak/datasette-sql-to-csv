#!/usr/bin/env node
import fs from "fs/promises";
import * as d3 from "d3-dsv";
import meow from "meow";

async function fetchUrl(url) {
  const response = await fetch(url);
  const text = await response.text();
  const csv = d3.csvParse(text);
  return csv;
}

async function fetchAllPages(data = [], url, limit, pageNumber = 0) {
  console.log(`Fetching page next page (${pageNumber})`);
  const offset = pageNumber * limit;
  const nextUrl = `${
    url.replace("?sql", ".csv?sql")
  }+limit+${limit}+offset+${offset}`;
  const csv = await fetchUrl(nextUrl);
  const all = [...data, ...csv];
  /*
      if the number of rows is less than the limit
      we've reached the end of the query
  */
  if (csv.length <= limit) return all;

  /* otherwise there are more pages to fetch */
  return fetchAllPages(all, url, limit, pageNumber + 1);
}

const cli = meow(
  `
	Usage
	  $ datasette-sql-to-csv <url> -o data.csv

	Options
   --limit, -l       The number of rows per page, default is 1,000
	  --output, -o      The output file
`,
  {
    importMeta: import.meta, // This is required
    flags: {
      limit: {
        type: "number",
        shortFlag: "l",
        default: 1000,
      },
      output: {
        type: "string",
        shortFlag: "o",
        default: "data.csv",
      },
    },
  },
);

if (cli.input.length === 0) {
  console.error(`A URL is required`);
  process.exit(1);
} else {
  const data = await fetchAllPages([], cli.input[0], cli.flags.limit, 0);
  await fs.writeFile(cli.flags.output, d3.csvFormat(data));
  console.log(
    `Done! Wrote ${
      data.length.toLocaleString("en-US")
    } rows to ${cli.flags.output}`,
  );
}
