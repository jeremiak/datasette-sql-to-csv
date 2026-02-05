#!/usr/bin/env node
import fs from "fs/promises";
import meow from "meow";
import { fetchAllPages } from "./utils.js";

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
