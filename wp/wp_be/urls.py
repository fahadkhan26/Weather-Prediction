from django.urls import path
from . import views

urlpatterns = [
    # ... other patterns ...

    # 1. NEW: Add this line BEFORE the date pattern
    path('api/weather/history/', views.get_history, name='get_history'),

    # 2. Your existing weather date pattern
    path('api/weather/<str:date>/', views.get_weather, name='get_weather'),
]