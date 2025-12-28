from django.shortcuts import render
from django.http import JsonResponse
from datetime import datetime, timedelta
from .models import WeatherData

# Create your views here.

# This serves the React App
def index(request):
    return render(request, 'index.html')

# This is the API endpoint React will call
def get_weather(request, date):
    try:
        # Convert string date (YYYY-MM-DD) to Python date object
        target_date = datetime.strptime(date, '%Y-%m-%d').date()
        
        
        # 1. Get the specific day's data
        day_data = WeatherData.objects.get(date=target_date)
        
        # 2. Get the next 7 days for the forecast
        end_date = target_date + timedelta(days=7)
        forecast_data = WeatherData.objects.filter(date__gt=target_date, date__lte=end_date)

        # Helper to format a single record into a dictionary
        def format_record(record):
            return {
                "date": record.date.strftime('%Y-%m-%d'),
                "rr_temp": record.rr_temp,
                "xg_temp": record.xg_temp,
                "actual_temp": record.actual_temp,
                
                "rr_humidity": record.rr_humidity,
                "xg_humidity": record.xg_humidity,
                "actual_humidity": record.actual_humidity,
                
                "rr_precip": record.rr_precip,
                "xg_precip": record.xg_precip,
                "actual_precip": record.actual_precip,
                
                "rr_wind": record.rr_wind,
                "xg_wind": record.xg_wind,
                "actual_wind": record.actual_wind,
            }

        response_data = {
            "selected": format_record(day_data),
            "forecast": [format_record(item) for item in forecast_data]
        }

        return JsonResponse(response_data)

    except WeatherData.DoesNotExist:
        return JsonResponse({"error": "Data not found for this date"}, status=404)
    except ValueError:
        return JsonResponse({"error": "Invalid date format. Use YYYY-MM-DD"}, status=400)
    

def get_history(request):
    """
    Returns all records that have actual observed data (History).
    """
    try:
        # Filter for records where actual_temp is not null (meaning it's a past record)
        # Order by date descending (newest first)
        history_records = WeatherData.objects.filter(actual_temp__isnull=False).order_by('-date')

        data = []
        for record in history_records:
            data.append({
                'date': record.date,
                'actual_temp': record.actual_temp,
                'actual_humidity': record.actual_humidity,
                'actual_precip': record.actual_precip,
                'actual_wind': record.actual_wind,
            })
        
        return JsonResponse(data, safe=False)

    except Exception as e:
        print("Error fetching history:", e)
        return JsonResponse({'error': str(e)}, status=500)