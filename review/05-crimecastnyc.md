# CrimeCastNYC — Work Review

> Evidence basis: public repository history and tree were inspected on 29 September 2026, selecting the newest substantive branch rather than assuming the default branch was authoritative. Uploaded work-context documents were treated as detailed evidence and corrected against newer public branches where available. Claims below intentionally distinguish implemented code, measured results, stated intentions, and unsupported assertions.

## Verdict

A compact, thoughtfully structured coursework-scale data-engineering pipeline. Its strongest work is physical data modeling and pipeline composition; it should not be sold as a large production platform or an operational Spark pipeline.

## Scale and ownership

- Branch: `main`, head `7414e89`, the only branch.
- Three commits, all by Anurag; 996 Python lines across 13 files, no tests and a nine-page wiki.
- Data scope stated by the project: NYPD 911 calls covering 2004–2024.

## Work performed

- Built year-chunked ingestion from Socrata.
- Cleaned data into Parquet and bulk-loaded a year-partitioned PostgreSQL star schema.
- Added vectorized Apriori association-rule mining.
- Added logistic regression for priority classification and ridge regression for precinct/hour volume.
- Generated time-series, heatmap and prediction visualizations.
- Added one-command step orchestration and Docker Compose for PostgreSQL.

## Strongest evidence

The deliberate star schema, year partitioning, Parquet intermediate and vectorized Apriori implementation are the genuine engineering contributions. The end-to-end stage runner also makes the project easier to reproduce than a notebook-only submission.

## Limitations

- A PySpark cleaner exists but the executable pipeline calls the pandas cleaner. Do not call this a Spark pipeline.
- No tests, CI, migrations or committed analytical outputs.
- No model metrics or mined rules are preserved.
- Three commits over two weeks provide little iteration history.

## Repository actions

1. Correct the README headline to pandas, or wire and benchmark Spark honestly.
2. Add fixture-based tests for downloader, cleaning contracts, schema loading and Apriori.
3. Commit a small generated results package and data dictionary.
4. Add migration tooling or remove unused Alembic dependency.

## Short copy

**Card:** A compact ETL and analytics pipeline for two decades of NYPD 911 data, using Parquet, a partitioned PostgreSQL star schema, vectorized Apriori and classical predictive models.
