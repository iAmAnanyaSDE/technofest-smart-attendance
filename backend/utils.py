import pandas as pd
import os
from datetime import datetime

CSV_FILE = 'attendance.csv'

def get_attendance_data():
    """Reads the attendance CSV and returns a list of dictionaries."""
    if not os.path.exists(CSV_FILE):
        return []
    
    try:
        df = pd.read_csv(CSV_FILE)
        # Ensure columns exist, if not return empty
        if df.empty:
            return []
        
        # Sort by Date and Time descending (newest first)
        df = df.sort_values(by=['Date', 'Time'], ascending=False)
        # Ensure Status column exists for older compatibility
        if 'Status' not in df.columns:
            df['Status'] = 'In'
        return df.to_dict(orient='records')
    except Exception as e:
        print(f"Error reading CSV: {e}")
        return []

def get_today_stats():
    """Calculates total unique students and currently inside."""
    if not os.path.exists(CSV_FILE):
        return {"total_entered": 0, "currently_inside": 0}
    
    try:
        df = pd.read_csv(CSV_FILE)
        if df.empty:
            return {"total_entered": 0, "currently_inside": 0}
        
        today_str = datetime.now().strftime('%Y-%m-%d')
        today_df = df[df['Date'] == today_str]
        
        if today_df.empty:
            return {"total_entered": 0, "currently_inside": 0}

        # Ensure Status column exists
        if 'Status' not in today_df.columns:
            today_df['Status'] = 'In'

        total_entered = today_df['Name'].nunique()
        
        # Calculate Currently Inside: For each person, their LATEST scan determines if they are inside
        currently_inside = 0
        latest_scans = today_df.sort_values('Time').groupby('Name').tail(1)
        currently_inside = len(latest_scans[latest_scans['Status'] == 'In'])
        
        return {
            "total_entered": int(total_entered),
            "currently_inside": int(currently_inside)
        }
    except Exception as e:
        print(f"Error calculating stats: {e}")
        return {"total_entered": 0, "currently_inside": 0}

def add_attendance_record(name):
    """Adds a new attendance record with In/Out logic."""
    now = datetime.now()
    date_str = now.strftime('%Y-%m-%d')
    time_str = now.strftime('%H:%M:%S')
    
    file_exists = os.path.exists(CSV_FILE)
    status = 'In' # Default
    
    # Logic: Find last scan of this person today
    if file_exists:
        try:
            df = pd.read_csv(CSV_FILE)
            if not df.empty:
                # Ensure Status exists
                if 'Status' not in df.columns:
                    df['Status'] = 'In'
                    
                df['DateTime'] = pd.to_datetime(df['Date'] + ' ' + df['Time'])
                last_record = df[(df['Name'] == name) & (df['Date'] == date_str)].sort_values(by='DateTime', ascending=False)
                
                if not last_record.empty:
                    last_time = last_record.iloc[0]['DateTime']
                    last_status = last_record.iloc[0]['Status']
                    current_time = pd.to_datetime(f"{date_str} {time_str}")
                    
                    if (current_time - last_time).total_seconds() < 5:
                        return {"success": False, "reason": "cooldown"}
                        
                    # Toggle Status
                    if last_status == 'In':
                        status = 'Out'
                    else:
                        status = 'In'
        except:
            pass

    import csv
    with open(CSV_FILE, mode='a', newline='') as file:
        writer = csv.writer(file)
        if not file_exists:
            writer.writerow(['Name', 'Date', 'Time', 'Status'])
        writer.writerow([name, date_str, time_str, status])
        
    return {"success": True, "status": status, "name": name}

def clear_attendance_data():
    """Clears all attendance data."""
    import csv
    with open(CSV_FILE, mode='w', newline='') as file:
        writer = csv.writer(file)
        writer.writerow(['Name', 'Date', 'Time', 'Status'])
    return True
