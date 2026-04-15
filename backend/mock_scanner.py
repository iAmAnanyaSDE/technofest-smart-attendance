import csv
from datetime import datetime
import os

CSV_FILE = 'attendance.csv'

def mark_attendance(name):
    """Appends a new record to the attendance.csv file."""
    now = datetime.now()
    date_str = now.strftime('%Y-%m-%d')
    time_str = now.strftime('%H:%M')
    
    file_exists = os.path.exists(CSV_FILE)
    
    with open(CSV_FILE, mode='a', newline='') as file:
        writer = csv.writer(file)
        # Write header if file is new
        if not file_exists:
            writer.writerow(['Name', 'Date', 'Time'])
        
        writer.writerow([name, date_str, time_str])
    
    print(f"✅ Attendance marked for {name} ({date_str} {time_str})")

if __name__ == "__main__":
    print("--- 📸 Mock Scanner Tool ---")
    print("Type a name to simulate a scan (or 'exit' to quit):")
    
    while True:
        user_input = input("Scan Name > ").strip()
        if user_input.lower() == 'exit':
            break
        if user_input:
            mark_attendance(user_input)
            print("Check your dashboard! It will refresh in 10 seconds.")
        else:
            print("Please enter a valid name.")
