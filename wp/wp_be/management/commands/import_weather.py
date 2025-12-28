import csv
from datetime import datetime
from django.core.management.base import BaseCommand
from wp_be.models import WeatherData

class Command(BaseCommand):
    help = 'Import weather predictions from CSV'

    def add_arguments(self, parser):
        parser.add_argument('csv_file', type=str)

    def handle(self, *args, **kwargs):
        csv_file_path = kwargs['csv_file']
        
        records = []
        with open(csv_file_path, 'r', encoding='utf-8-sig') as file:  # utf-8-sig handles BOM if present
            reader = csv.DictReader(file)
            
            for row in reader:
                try:
                    # Parse date format "1/1/2025" (Month/Day/Year)
                    date_str = row['Date']
                    date_obj = datetime.strptime(date_str, '%m/%d/%Y').date()

                    # Helper function to handle empty strings safely
                    def get_float(value):
                        if not value or value.strip() == '':
                            return None
                        return float(value)

                    record = WeatherData(
                        date=date_obj,
                        
                        # Temperature
                        rr_temp=get_float(row['rr_predicted_tavg']),
                        xg_temp=get_float(row['xg_predicted_tavg']),
                        actual_temp=get_float(row['Actual_Tavg']),

                        # Humidity
                        rr_humidity=get_float(row['rr_predicted_humidity']),
                        xg_humidity=get_float(row['xg_predicted_humidity']),
                        actual_humidity=get_float(row['Actual_Humidity']),

                        # Precipitation
                        rr_precip=get_float(row['rr_predicted_prcp']),
                        xg_precip=get_float(row['xg_predicted_prcp']),
                        actual_precip=get_float(row['Actual_Precip']),

                        # Wind Speed
                        rr_wind=get_float(row['rr_predicted_wspd']),
                        xg_wind=get_float(row['xg_predicted_wspd']),
                        actual_wind=get_float(row['Actual_WindSpeed'])
                    )
                    records.append(record)
                    
                except ValueError as e:
                    self.stdout.write(self.style.ERROR(f"Skipping row due to error: {e} | Row: {row}"))

        # Clear old data before importing (optional, keeps it clean)
        WeatherData.objects.all().delete()
        
        # Bulk Create
        WeatherData.objects.bulk_create(records)
        self.stdout.write(self.style.SUCCESS(f'Successfully imported {len(records)} weather records!'))