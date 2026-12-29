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


@router.get("/kpis")
def dashboard_kpis():
    return get_dashboard_kpis()
@router.get("/regional-sales")
def regional_sales():
    return get_regional_sales()

@router.get("/top-games")
def top_games(limit: int = Query(default=10, ge=1, le=100)):
    return get_top_games(limit)


@router.get("/top-publishers")
def top_publishers(limit: int = Query(default=10, ge=1, le=100)):
    return get_top_publishers(limit)

@router.get("/sales-trends")
def sales_trends():
    return get_sales_trends()

@router.get("/genre-performance")
def genre_performance():
    return get_genre_performance()


@router.get("/platform-performance")
def platform_performance():
    return get_platform_performance()

@router.get("/games")
def games_search(
    search: str = None,
    genre: str = None,
    platform: str = None,
    publisher: str = None,
    year: int = None,
    limit: int = 20,
    offset: int = 0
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