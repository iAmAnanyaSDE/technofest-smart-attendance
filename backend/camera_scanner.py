import cv2
import csv
from datetime import datetime
import os
import time

CSV_FILE = 'attendance.csv'

def mark_attendance(name):
    """Appends a new record to the attendance.csv file if not recently marked."""
    now = datetime.now()
    date_str = now.strftime('%Y-%m-%d')
    time_str = now.strftime('%H:%M:%S')
    
    file_exists = os.path.exists(CSV_FILE)
    
    with open(CSV_FILE, mode='a', newline='') as file:
        writer = csv.writer(file)
        if not file_exists:
            writer.writerow(['Name', 'Date', 'Time'])
        writer.writerow([name, date_str, time_str])
    
    print(f"✅ [SUCCESS] Attendance marked for: {name} at {time_str}")

def start_camera_scanner():
    """Opens webcam and scans for QR codes."""
    # Initialize the camera (0 is usually the default camera)
    cap = cv2.VideoCapture(0)
    
    # Use OpenCV's built-in QR code detector
    detector = cv2.QRCodeDetector()
    
    print("--- 📸 Smart Attendance Camera Scanner ---")
    print("Scanning... Show a QR code to the camera.")
    print("Press 'q' to quit.")

    last_scanned_name = ""
    last_scan_time = 0
    COOLDOWN_SECONDS = 5 # Prevent multiple scans of the same person within 5 seconds

    while True:
        # Capture frame-by-frame
        ret, frame = cap.read()
        if not ret:
            print("Failed to grab frame. Make sure your camera is connected.")
            break

        # Detect and decode QR code
        data, bbox, straight_qrcode = detector.detectAndDecode(frame)

        # check if there is a QR code in the image
        if data:
            current_time = time.time()
            
            # Simple logic to avoid multiple scans of the same person too quickly
            if data != last_scanned_name or (current_time - last_scan_time) > COOLDOWN_SECONDS:
                mark_attendance(data)
                last_scanned_name = data
                last_scan_time = current_time
                
                # Visual feedback: Draw a green box around the QR code
                if bbox is not None:
                    for i in range(len(bbox)):
                        cv2.line(frame, tuple(map(int, bbox[i][0])), tuple(map(int, bbox[(i+1) % len(bbox)][0])), (0, 255, 0), 3)

        # Display the resulting frame
        cv2.putText(frame, "Scanning Attendance...", (20, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
        cv2.imshow('Smart Attendance Scanner', frame)

        # Stop scanning if 'q' is pressed
        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

    # Release the camera and close windows
    cap.release()
    cv2.destroyAllWindows()

if __name__ == "__main__":
    start_camera_scanner()
