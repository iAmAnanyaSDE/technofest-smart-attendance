from flask import Flask, jsonify, send_file, request
from flask_cors import CORS
from utils import get_attendance_data, get_today_stats, add_attendance_record, clear_attendance_data
import os

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend integration

@app.route('/attendance', methods=['GET', 'POST', 'DELETE'])
def attendance():
    """Endpoint to manage attendance records."""
    if request.method == 'POST':
        data = request.json
        if not data or 'name' not in data:
            return jsonify({"error": "Name is required"}), 400
        
        result = add_attendance_record(data['name'])
        if result.get("success"):
            return jsonify({
                "message": f"{data['name']} checked {result['status'].lower()}",
                "status": result["status"],
                "name": data['name']
            }), 201
        else:
            return jsonify({"message": f"Cooldown active for {data['name']}"}), 200
            
    elif request.method == 'DELETE':
        clear_attendance_data()
        return jsonify({"message": "All attendance data cleared"}), 200
        
    # Default GET behavior
    data = get_attendance_data()
    return jsonify(data)

@app.route('/stats', methods=['GET'])
def stats():
    """Endpoint to get daily statistics."""
    stats_data = get_today_stats()
    return jsonify(stats_data)

@app.route('/download', methods=['GET'])
def download():
    """Endpoint to download the attendance.csv file."""
    csv_path = 'attendance.csv'
    if os.path.exists(csv_path):
        return send_file(csv_path, as_attachment=True, download_name='attendance.csv')
    else:
        return jsonify({"error": "File not found"}), 404

if __name__ == '__main__':
    # Running on port 5000 by default
    app.run(debug=True, port=5000)
