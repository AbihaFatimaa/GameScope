# GameScope Dataset Reference

## Dataset overview
GameScope uses the Kaggle Video Game Sales with Ratings dataset.

The cleaned dataset contains 16,717 records and 16 columns. It covers video game sales across platforms, genres, publishers, developers, and release years.

## Dataset fields
- Name: Video game title.
- Platform: Gaming platform.
- Year_of_Release: Release year.
- Genre: Game genre.
- Publisher: Publishing company.
- NA_Sales: Sales in North America, in millions.
- EU_Sales: Sales in Europe, in millions.
- JP_Sales: Sales in Japan, in millions.
- Other_Sales: Sales in other regions, in millions.
- Global_Sales: Total global sales, in millions.
- Critic_Score: Critics' rating.
- Critic_Count: Number of critic reviews.
- User_Score: User rating.
- User_Count: Number of user reviews.
- Developer: Game developer.
- Rating: Content rating.

## Verified dataset statistics
- Total game records: 16,717.
- Unique game titles: 11,562.
- Total global sales: 8,917.88 million units.
- Unique platforms: 31.
- Unique genres: 12.

## Highest-selling games
The leading games by global sales in the cleaned dataset include:
1. Wii Sports: 82.53 million.
2. Grand Theft Auto V: 56.57 million.
3. Super Mario Bros.: 45.31 million.

## Regional genre preferences
North America:
- Action: 879.01 million.
- Sports: 684.43 million.
- Shooter: 592.24 million.

Europe:
- Action: 519.13 million.
- Sports: 376.79 million.
- Shooter: 317.34 million.

Japan:
- Role-Playing: 355.46 million.
- Action: 161.44 million.
- Sports: 135.54 million.

## Important interpretation notes
- Sales values represent reported historical sales in millions of units.
- Dataset trends describe this dataset and should not automatically be generalized to the entire video game industry.
- Historical sales patterns do not guarantee future game performance.
- Global_Sales is the prediction target in the machine learning component. It must not be used as an input feature when predicting itself.
- Missing values and data-cleaning decisions should be considered when interpreting results.

## Source
Kaggle: Video Game Sales with Ratings.
Dataset: https://www.kaggle.com/datasets/rush4ratio/video-game-sales-with-ratings
