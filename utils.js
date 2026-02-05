import * as d3 from "d3-dsv";

export async function fetchCsvUrl(url) {
  const response = await fetch(url);
  const text = await response.text();
  const csv = d3.csvParse(text);
  return csv;
}

export async function fetchAllPages(data = [], url, limit, pageNumber = 0) {
  console.log(`Fetching page next page of ${limit} results (${pageNumber})`);
  const offset = pageNumber * limit;
  const nextUrl = `${
    url.replace("?sql", ".csv?sql")
  }+limit+${limit}+offset+${offset}`;
  const csv = await fetchCsvUrl(nextUrl);
  const all = [...data, ...csv];
  /*
      if the number of rows is less than the limit
      we've reached the end of the query
  */
  if (csv.length < limit) return all;

  /* otherwise there are more pages to fetch */
  return fetchAllPages(all, url, limit, pageNumber + 1);
}