import pandas as pd
from pathlib import Path

# Locate the cleaned dataset
DATA_PATH = (
    Path(__file__).resolve().parents[2]
    / "data"
    / "processed"
    / "vgsales_cleaned.csv"
)

# Load dataset once
df = pd.read_csv(DATA_PATH)

def apply_dashboard_filters(
    genre: str = None,
    platform: str = None,
    publisher: str = None,
    year: int = None
):
    """Return dataset records matching the selected dashboard filters."""

    filtered = df.copy()

    if genre:
        filtered = filtered[
            filtered["Genre"].str.casefold() == genre.casefold()
        ]

    if platform:
        filtered = filtered[
            filtered["Platform"].str.casefold() == platform.casefold()
        ]

    if publisher:
        filtered = filtered[
            filtered["Publisher"].str.casefold() == publisher.casefold()
        ]

    if year is not None:
        filtered = filtered[
            filtered["Year_of_Release"] == year
        ]

    return filtered
def get_dashboard_kpis(
    genre: str = None,
    platform: str = None,
    publisher: str = None,
    year: int = None
):
    """Return dashboard statistics for the selected filters."""

    filtered = apply_dashboard_filters(
        genre=genre,
        platform=platform,
        publisher=publisher,
        year=year
    )

    return {
        "total_games": int(len(filtered)),
        "unique_titles": int(filtered["Name"].nunique()),
        "total_global_sales": round(
            float(filtered["Global_Sales"].sum()), 2
        ),
        "total_platforms": int(filtered["Platform"].nunique()),
        "total_genres": int(filtered["Genre"].nunique())
    }
def get_regional_sales(
    genre: str = None,
    platform: str = None,
    publisher: str = None,
    year: int = None
):
    """Return regional sales for the selected dashboard filters."""

    filtered = apply_dashboard_filters(
        genre=genre,
        platform=platform,
        publisher=publisher,
        year=year
    )

    regions = {
        "North America": "NA_Sales",
        "Europe": "EU_Sales",
        "Japan": "JP_Sales",
        "Other": "Other_Sales"
    }

    return {
        region: round(float(filtered[column].sum()), 2)
        for region, column in regions.items()
    }

def get_top_games(
    limit: int = 10,
    genre: str = None,
    platform: str = None,
    publisher: str = None,
    year: int = None
):
    """Return the highest-selling games matching dashboard filters."""

    filtered = apply_dashboard_filters(
        genre=genre,
        platform=platform,
        publisher=publisher,
        year=year
    )

    top_games = (
        filtered.groupby("Name", as_index=False)
        .agg(
            Global_Sales=("Global_Sales", "sum"),
            Platform=("Platform", "nunique")
        )
        .sort_values("Global_Sales", ascending=False)
        .head(limit)
    )

    top_games = top_games.rename(
        columns={"Platform": "platform_count"}
    )

    top_games["Global_Sales"] = top_games["Global_Sales"].round(2)

    return top_games.to_dict(orient="records")


def get_top_publishers(
    limit: int = 10,
    genre: str = None,
    platform: str = None,
    publisher: str = None,
    year: int = None
):
    """Return the highest-selling publishers matching dashboard filters."""

    filtered = apply_dashboard_filters(
        genre=genre,
        platform=platform,
        publisher=publisher,
        year=year
    )

    top_publishers = (
        filtered.groupby("Publisher", as_index=False)
        .agg(
            Global_Sales=("Global_Sales", "sum"),
            Game_Count=("Name", "nunique")
        )
        .sort_values("Global_Sales", ascending=False)
        .head(limit)
    )

    top_publishers["Global_Sales"] = (
        top_publishers["Global_Sales"].round(2)
    )

    return top_publishers.to_dict(orient="records")
def get_sales_trends(
    genre: str = None,
    platform: str = None,
    publisher: str = None,
    year: int = None
):
    """Return yearly sales and release trends for selected filters."""

    filtered = apply_dashboard_filters(
        genre=genre,
        platform=platform,
        publisher=publisher,
        year=year
    )

    yearly_data = (
        filtered.dropna(subset=["Year_of_Release"])
        .groupby("Year_of_Release", as_index=False)
        .agg(
            Global_Sales=("Global_Sales", "sum"),
            Game_Entries=("Name", "count"),
            Unique_Titles=("Name", "nunique")
        )
        .sort_values("Year_of_Release")
    )

    yearly_data["Global_Sales"] = (
        yearly_data["Global_Sales"].round(2)
    )

    yearly_data["Year_of_Release"] = (
        yearly_data["Year_of_Release"].astype(int)
    )

    return yearly_data.to_dict(orient="records")

def get_genre_performance(
    genre: str = None,
    platform: str = None,
    publisher: str = None,
    year: int = None
):
    """Compare genre performance for the selected dashboard filters."""

    filtered = apply_dashboard_filters(
        genre=genre,
        platform=platform,
        publisher=publisher,
        year=year
    )

    genre_data = (
        filtered.dropna(subset=["Genre"])
        .groupby("Genre", as_index=False)
        .agg(
            Global_Sales=("Global_Sales", "sum"),
            Game_Entries=("Name", "count"),
            Unique_Titles=("Name", "nunique"),
            Average_Sales=("Global_Sales", "mean")
        )
        .sort_values("Global_Sales", ascending=False)
    )

    genre_data[["Global_Sales", "Average_Sales"]] = (
        genre_data[["Global_Sales", "Average_Sales"]].round(2)
    )

    return genre_data.to_dict(orient="records")

def get_platform_performance(
    genre: str = None,
    platform: str = None,
    publisher: str = None,
    year: int = None
):
    """Compare platform performance for selected dashboard filters."""

    filtered = apply_dashboard_filters(
        genre=genre,
        platform=platform,
        publisher=publisher,
        year=year
    )

    platform_data = (
        filtered.dropna(subset=["Platform"])
        .groupby("Platform", as_index=False)
        .agg(
            Global_Sales=("Global_Sales", "sum"),
            Game_Entries=("Name", "count"),
            Unique_Titles=("Name", "nunique"),
            Average_Sales=("Global_Sales", "mean")
        )
        .sort_values("Global_Sales", ascending=False)
    )

    platform_data[["Global_Sales", "Average_Sales"]] = (
        platform_data[["Global_Sales", "Average_Sales"]].round(2)
    )

    return platform_data.to_dict(orient="records")

def search_games(
    search: str = None,
    genre: str = None,
    platform: str = None,
    publisher: str = None,
    year: int = None,
    limit: int = 20,
    offset: int = 0
):
    """Search and filter game records."""

    filtered = df.copy()

    # Search by game title
    if search:
        filtered = filtered[
            filtered["Name"].str.contains(
                search, case=False, na=False, regex=False
            )
        ]

    # Apply exact filters
    if genre:
        filtered = filtered[
        filtered["Genre"].str.lower() == genre.lower()
    ]

    if platform:
        filtered = filtered[
        filtered["Platform"].str.lower() == platform.lower()
    ]

    if publisher:
        filtered = filtered[
        filtered["Publisher"].str.lower() == publisher.lower()
    ]

    if year is not None:
        filtered = filtered[
            filtered["Year_of_Release"] == year
        ]

    # Total matching records before pagination
    total = len(filtered)

    # Sort by sales, highest first
    filtered = filtered.sort_values(
        "Global_Sales", ascending=False
    )

    # Select fields for the dashboard table
    columns = [
        "Name",
        "Platform",
        "Year_of_Release",
        "Genre",
        "Publisher",
        "Global_Sales",
        "NA_Sales",
        "EU_Sales",
        "JP_Sales",
        "Other_Sales",
        "Rating"
    ]

    results = filtered[columns].iloc[offset:offset + limit].copy()

    # Convert missing values to JSON-compatible nulls
    results = results.astype(object).where(
        pd.notna(results), None
    )

    return {
        "total_results": int(total),
        "limit": limit,
        "offset": offset,
        "results": results.to_dict(orient="records")
    }

def compare_games(game_names: list[str]):
    comparisons = []
    not_found = []

    for game_name in game_names:
        matched = df[
            df["Name"].str.strip().str.casefold()
            == game_name.strip().casefold()
        ].copy()

        if matched.empty:
            not_found.append(game_name)
            continue

        matched = matched.sort_values(
            "Global_Sales", ascending=False
        )

        release_years = sorted(
            int(year)
            for year in matched["Year_of_Release"].dropna().unique()
        )

        comparisons.append({
            "name": matched["Name"].iloc[0],
            "total_global_sales": round(
                float(matched["Global_Sales"].sum()), 2
            ),
            "regional_sales": {
                "North America": round(
                    float(matched["NA_Sales"].sum()), 2
                ),
                "Europe": round(
                    float(matched["EU_Sales"].sum()), 2
                ),
                "Japan": round(
                    float(matched["JP_Sales"].sum()), 2
                ),
                "Other": round(
                    float(matched["Other_Sales"].sum()), 2
                )
            },
            "platforms": sorted(
                matched["Platform"].dropna().unique().tolist()
            ),
            "release_years": release_years,
            "genres": sorted(
                matched["Genre"].dropna().unique().tolist()
            ),
            "publishers": sorted(
                matched["Publisher"].dropna().unique().tolist()
            ),
            "platform_releases": (
                matched[
                    [
                        "Platform",
                        "Year_of_Release",
                        "Global_Sales",
                        "NA_Sales",
                        "EU_Sales",
                        "JP_Sales",
                        "Other_Sales"
                    ]
                ]
                .astype(object)
                .where(pd.notna(matched[
                    [
                        "Platform",
                        "Year_of_Release",
                        "Global_Sales",
                        "NA_Sales",
                        "EU_Sales",
                        "JP_Sales",
                        "Other_Sales"
                    ]
                ]), None)
                .to_dict(orient="records")
            )
        })

    return {
        "comparisons": comparisons,
        "not_found": not_found
    }


def get_filter_options():
    game_popularity = (
        df.groupby("Name", as_index=False)["Global_Sales"]
        .sum()
        .sort_values("Global_Sales", ascending=False)
    )

    return {
        "genres": sorted(df["Genre"].dropna().unique().tolist()),
        "platforms": sorted(df["Platform"].dropna().unique().tolist()),
        "publishers": sorted(df["Publisher"].dropna().unique().tolist()),
        "developers": sorted(df["Developer"].dropna().unique().tolist()),
        "game_titles": sorted(df["Name"].dropna().unique().tolist()),
        "popular_games": game_popularity.head(100).to_dict(orient="records"),
        "years": sorted(
            int(year)
            for year in df["Year_of_Release"].dropna().unique()
        )
    }

def get_regional_preferences():
    regions = {
        "North America": "NA_Sales",
        "Europe": "EU_Sales",
        "Japan": "JP_Sales",
        "Other": "Other_Sales"
    }

    result = {}

    for region, column in regions.items():
        preferences = (
            df.groupby("Genre")[column]
            .sum()
            .sort_values(ascending=False)
            .round(2)
        )

        result[region] = [
            {
                "genre": genre,
                "sales": float(sales)
            }
            for genre, sales in preferences.items()
        ]

    return result