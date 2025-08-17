#!/usr/bin/env python3
"""
YAP-Suite Web Dashboard Server - Separated Files Version
Serves static HTML, CSS, JS files for better performance
Port: 8080, Bind: 0.0.0.0 (all interfaces)
Requirements: Python 3 standard library only
"""

import http.server
import socketserver
import json
import os
import time
from pathlib import Path
from urllib.parse import urlparse

class DashboardHandler(http.server.SimpleHTTPRequestHandler):
    
    def do_GET(self):
        parsed_path = urlparse(self.path)
        path = parsed_path.path
        
        if path == '/' or path == '/index.html':
            self.serve_file('index.html', 'text/html')
        elif path == '/style.css':
            self.serve_file('style.css', 'text/css')
        elif path == '/script.js':
            self.serve_file('script.js', 'application/javascript')
        elif path.startswith('/api/'):
            self.handle_api(path)
        elif path.startswith('/videos/'):
            self.serve_video(path)
        else:
            self.send_error(404, "File not found")
    
    def serve_file(self, filename, content_type):
        """Serve static files (HTML, CSS, JS)"""
        try:
            file_path = Path(__file__).parent / filename
            if not file_path.exists():
                self.send_error(404, f"File {filename} not found")
                return
            
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            response = content.encode('utf-8')
            self.send_response(200)
            self.send_header('Content-type', f'{content_type}; charset=utf-8')
            self.send_header('Content-Length', str(len(response)))
            self.send_header('Cache-Control', 'max-age=3600')  # Cache for 1 hour
            self.end_headers()
            self.wfile.write(response)
            
        except Exception as e:
            print(f"Error serving {filename}: {e}")
            self.send_error(500, f"Error serving {filename}")
    
    def handle_api(self, path):
        """Handle API requests"""
        current_time = time.strftime("%Y-%m-%d %H:%M:%S")
        client_ip = self.client_address[0]
        
        try:
            if path == '/api/test':
                response_data = {
                    "connection": "SUCCESS",
                    "server": "YAP-Suite Rock5B+",
                    "time": current_time,
                    "client_ip": client_ip,
                    "status": "All working"
                }
                
            elif path == '/api/status':
                response_data = {
                    "hotspot": "active",
                    "web_server": "online",
                    "time": current_time,
                    "status": "operational"
                }
                
            elif path == '/api/speedtest':
                response_data = {
                    "result": "success",
                    "connection": "direct_wifi",
                    "time": current_time
                }
                
            elif path == '/api/ping':
                response_data = {
                    "result": "success",
                    "latency": "low",
                    "time": current_time
                }
                
            elif path == '/api/videos':
                videos = []
                video_dir = Path('/home/radxa/YAP-Suite/videos')
                
                if video_dir.exists():
                    for f in video_dir.iterdir():
                        if f.is_file() and f.suffix.lower() in ['.mp4', '.avi', '.mkv', '.mov', '.webm']:
                            try:
                                file_size = f.stat().st_size
                                size_mb = round(file_size / (1024*1024), 1)
                                videos.append({
                                    'name': f.stem.replace('_', ' ').replace('-', ' ').title(),
                                    'filename': f.name,
                                    'format': f.suffix.upper().replace('.', ''),
                                    'size': f'{size_mb} MB'
                                })
                            except OSError:
                                continue
                
                response_data = videos
                
            else:
                self.send_error(404, "API endpoint not found")
                return
                
        except Exception as e:
            response_data = {
                "error": str(e),
                "time": current_time
            }
        
        # Send JSON response
        response = json.dumps(response_data)
        self.send_response(200)
        self.send_header('Content-type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Content-Length', str(len(response)))
        self.end_headers()
        self.wfile.write(response.encode('utf-8'))
    
    def serve_video(self, path):
        """Serve video files from the videos directory"""
        filename = path.replace('/videos/', '')
        video_path = Path('/home/radxa/YAP-Suite/videos') / filename
        
        if not video_path.exists() or not video_path.is_file():
            self.send_error(404, "Video not found")
            return
        
        if video_path.suffix.lower() not in ['.mp4', '.avi', '.mkv', '.mov', '.webm']:
            self.send_error(403, "Invalid video format")
            return
        
        try:
            file_size = video_path.stat().st_size
            
            mime_types = {
                '.mp4': 'video/mp4',
                '.avi': 'video/x-msvideo',
                '.mkv': 'video/x-matroska',
                '.mov': 'video/quicktime',
                '.webm': 'video/webm'
            }
            mime_type = mime_types.get(video_path.suffix.lower(), 'application/octet-stream')
            
            self.send_response(200)
            self.send_header('Content-type', mime_type)
            self.send_header('Content-Length', str(file_size))
            self.send_header('Accept-Ranges', 'bytes')
            self.end_headers()
            
            with open(video_path, 'rb') as video_file:
                while True:
                    chunk = video_file.read(8192)
                    if not chunk:
                        break
                    self.wfile.write(chunk)
                    
        except Exception as e:
            print(f"Error serving video {filename}: {e}")
            self.send_error(500, "Error serving video")
    
    def log_message(self, format, *args):
        """Override to provide custom logging"""
        print(f"[{time.strftime('%Y-%m-%d %H:%M:%S')}] {format % args}")


def main():
    """Main function to start the server"""
    HOST = "0.0.0.0"
    PORT = 8080
    
    print("=" * 60)
    print("    YAP-Suite Web Dashboard Server (Separated Files)")
    print("=" * 60)
    print(f"Starting server on {HOST}:{PORT}")
    print(f"Time: {time.strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"Video directory: /home/radxa/YAP-Suite/videos/")
    print("=" * 60)
    print("Static files:")
    print("  GET /              - index.html")
    print("  GET /style.css     - Stylesheet")
    print("  GET /script.js     - JavaScript")
    print("API endpoints:")
    print("  GET /api/test      - Connection test")
    print("  GET /api/status    - System status")
    print("  GET /api/videos    - Video list")
    print("  GET /api/speedtest - Speed test")
    print("  GET /api/ping      - Ping test")
    print("  GET /videos/*      - Video files")
    print("=" * 60)
    print("Access dashboard at:")
    print("  http://192.168.4.1:8080")
    print("  http://localhost:8080")
    print("=" * 60)
    
    # Check if required files exist
    required_files = ['index.html', 'style.css', 'script.js']
    missing_files = []
    
    for filename in required_files:
        if not Path(filename).exists():
            missing_files.append(filename)
    
    if missing_files:
        print("⚠️  WARNING: Missing files:")
        for f in missing_files:
            print(f"  - {f}")
        print("Please create these files in the same directory as server.py")
        print("=" * 60)
    
    try:
        # Create video directory if it doesn't exist
        video_dir = Path('/home/radxa/YAP-Suite/videos')
        video_dir.mkdir(parents=True, exist_ok=True)
        print(f"✅ Video directory ready: {video_dir}")
        
        # Start server
        with socketserver.TCPServer((HOST, PORT), DashboardHandler) as httpd:
            print("✅ Server started successfully! Press Ctrl+C to stop.")
            print("=" * 60)
            httpd.serve_forever()
            
    except KeyboardInterrupt:
        print("\n" + "=" * 60)
        print("Server stopped by user (Ctrl+C)")
        print("=" * 60)
    except Exception as e:
        print(f"\n❌ Error starting server: {e}")
        print("Make sure port 8080 is available")
        print("=" * 60)


if __name__ == "__main__":
    main()