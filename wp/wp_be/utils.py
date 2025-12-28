import requests
import pandas as pd

API_KEY = "GABQQ6GNY3Z94SC9HCWYDX73P"
location = "Islamabad,PK"
start = "2025-01-01"
end   = "2025-12-31"

url = (
    f"https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/"
    f"timeline/{location}/{start}/{end}"
    f"?unitGroup=metric&key={API_KEY}&contentType=json&include=days"
)

# Make request
response = requests.get(url)
response.raise_for_status()  # raise error if request fails

data = response.json()

# Extract daily weather data
days_data = data["days"]

# Convert to DataFrame
df = pd.DataFrame(days_data)

# Save CSV in same directory
csv_filename = "islamabad_weather_2025.csv"
df.to_csv(csv_filename, index=False)

print(f"CSV file saved as: {csv_filename}")
