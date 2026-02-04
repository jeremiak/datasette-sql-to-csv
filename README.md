# datasette-sql-to-csv

Download all of the results of a Datasette SQL query into a CSV file.

## Usage

```sh
$ datasette-sql-to-csv <url> -o data.csv
```

### Options

--limit, -l       The number of rows per page, default is 1,000
--output, -o      The output file