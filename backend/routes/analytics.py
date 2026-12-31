from fastapi import APIRouter, Query

from backend.services.analytics_service import (
    get_dashboard_kpis,
    get_regional_sales,
    get_top_games,
    get_top_publishers,
    get_sales_trends,
    get_genre_performance,
    get_platform_performance,
    search_games,
    get_filter_options,
    get_regional_preferences,
    compare_games
)

router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"]
)


# Shared dashboard filter parameters
def dashboard_filters(
    genre: str = None,
    platform: str = None,
    publisher: str = None,
    year: int = None
):
    return {
        "genre": genre,
        "platform": platform,
        "publisher": publisher,
        "year": year
    }


@router.get("/kpis")
def dashboard_kpis(
    genre: str = None,
    platform: str = None,
    publisher: str = None,
    year: int = None
):
    return get_dashboard_kpis(**dashboard_filters(
        genre, platform, publisher, year
    ))


@router.get("/regional-sales")
def regional_sales(
    genre: str = None,
    platform: str = None,
    publisher: str = None,
    year: int = None
):
    return get_regional_sales(**dashboard_filters(
        genre, platform, publisher, year
    ))


@router.get("/top-games")
def top_games(
    limit: int = Query(default=10, ge=1, le=100),
    genre: str = None,
    platform: str = None,
    publisher: str = None,
    year: int = None
):
    return get_top_games(
        limit=limit,
        **dashboard_filters(genre, platform, publisher, year)
    )


@router.get("/top-publishers")
def top_publishers(
    limit: int = Query(default=10, ge=1, le=100),
    genre: str = None,
    platform: str = None,
    publisher: str = None,
    year: int = None
):
    return get_top_publishers(
        limit=limit,
        **dashboard_filters(genre, platform, publisher, year)
    )


@router.get("/sales-trends")
def sales_trends(
    genre: str = None,
    platform: str = None,
    publisher: str = None,
    year: int = None
):
    return get_sales_trends(**dashboard_filters(
        genre, platform, publisher, year
    ))


@router.get("/genre-performance")
def genre_performance(
    genre: str = None,
    platform: str = None,
    publisher: str = None,
    year: int = None
):
    return get_genre_performance(**dashboard_filters(
        genre, platform, publisher, year
    ))


@router.get("/platform-performance")
def platform_performance(
    genre: str = None,
    platform: str = None,
    publisher: str = None,
    year: int = None
):
    return get_platform_performance(**dashboard_filters(
        genre, platform, publisher, year
    ))


@router.get("/games")
def games_search(
    search: str = None,
    genre: str = None,
    platform: str = None,
    publisher: str = None,
    year: int = None,
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0)
):
    return search_games(
        search=search,
        genre=genre,
        platform=platform,
        publisher=publisher,
        year=year,
        limit=limit,
        offset=offset
    )


@router.get("/compare")
def game_comparison(
    games: list[str] = Query(..., min_length=2, max_length=4)
):
    return compare_games(games)


@router.get("/filter-options")
def filter_options():
    return get_filter_options()


@router.get("/regional-preferences")
def regional_preferences():
    return get_regional_preferences()