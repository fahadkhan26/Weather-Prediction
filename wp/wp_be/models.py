from django.db import models

class WeatherData(models.Model):
    date = models.DateField(unique=True, db_index=True)
    
    # Temperature (Average)
    rr_temp = models.FloatField(help_text="Ridge Predicted Temp")
    xg_temp = models.FloatField(help_text="XGBoost Predicted Temp")
    actual_temp = models.FloatField(null=True, blank=True)

    # Humidity
    rr_humidity = models.FloatField(help_text="Ridge Predicted Humidity")
    xg_humidity = models.FloatField(help_text="XGBoost Predicted Humidity")
    actual_humidity = models.FloatField(null=True, blank=True)

    # Precipitation
    rr_precip = models.FloatField(help_text="Ridge Predicted Precipitation")
    xg_precip = models.FloatField(help_text="XGBoost Predicted Precipitation")
    actual_precip = models.FloatField(null=True, blank=True)

    # Wind Speed
    rr_wind = models.FloatField(help_text="Ridge Predicted Wind Speed")
    xg_wind = models.FloatField(help_text="XGBoost Predicted Wind Speed")
    actual_wind = models.FloatField(null=True, blank=True)

    def __str__(self):
        return f"{self.date}"

    class Meta:
        ordering = ['date']