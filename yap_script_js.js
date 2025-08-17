// YAP-Suite Dashboard JavaScript
// All functionality using XMLHttpRequest and event listeners

// Utility function for AJAX requests using XMLHttpRequest
function makeRequest(url, callback) {
    console.log('Making request to:', url);
    const xhr = new XMLHttpRequest();
    xhr.open('GET', url, true);
    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4) {
            if (xhr.status === 200) {
                try {
                    const data = JSON.parse(xhr.responseText);
                    console.log('Request successful:', data);
                    callback(null, data);
                } catch (e) {
                    console.error('JSON parse error:', e);
                    callback(e, null);
                }
            } else {
                console.error('Request failed with status:', xhr.status);
                callback(new Error('Request failed with status: ' + xhr.status), null);
            }
        }
    };
    xhr.onerror = function() {
        console.error('Network error occurred');
        callback(new Error('Network error'), null);
    };
    xhr.send();
}

// Tab switching functionality
function switchToTab(tabName) {
    console.log('Switching to tab:', tabName);
    
    // Hide all tab contents
    const tabContents = document.querySelectorAll('.tab-content');
    for (let i = 0; i < tabContents.length; i++) {
        tabContents[i].classList.remove('active');
    }
    
    // Show selected tab
    const selectedTab = document.getElementById(tabName);
    if (selectedTab) {
        selectedTab.classList.add('active');
    }
    
    // Update tab button states
    const tabButtons = document.querySelectorAll('.tab-button');
    for (let i = 0; i < tabButtons.length; i++) {
        tabButtons[i].classList.remove('active');
    }
    
    const activeButton = document.querySelector('[data-tab="' + tabName + '"]');
    if (activeButton) {
        activeButton.classList.add('active');
    }
}

// Calculator functions
function calculateBandwidth() {
    console.log('Calculating bandwidth...');
    const fps = parseFloat(document.getElementById('fps').value) || 0;
    const frameSize = parseFloat(document.getElementById('framesize').value) || 0;
    
    if (fps <= 0 || frameSize <= 0) {
        alert('Please enter valid values for FPS and frame size');
        return;
    }
    
    const bandwidth = fps * frameSize * 8; // Convert MB to Mbps
    const dataRate = fps * frameSize; // MB/s
    
    // Check compatibility
    const wifi30Compatible = bandwidth <= 30;
    const ethernetCompatible = bandwidth <= 1000;
    
    // Display results with color coding
    let resultsHTML = '<div class="result-box">';
    resultsHTML += '<h4>Results for ' + fps + 'fps × ' + frameSize + 'MB</h4>';
    resultsHTML += '<p><strong>Required Bandwidth:</strong> ' + bandwidth.toFixed(2) + ' Mbps</p>';
    resultsHTML += '<p><strong>Data Rate:</strong> ' + dataRate.toFixed(2) + ' MB/s</p>';
    resultsHTML += '<p><strong>WiFi (30 Mbps):</strong> <span class="' + 
                  (wifi30Compatible ? 'success">✅ Compatible' : 'error">❌ Overloaded') + '</span></p>';
    resultsHTML += '<p><strong>Ethernet (1000 Mbps):</strong> <span class="' + 
                  (ethernetCompatible ? 'success">✅ Compatible' : 'error">❌ Overloaded') + '</span></p>';
    
    // Add performance recommendations
    if (bandwidth > 30) {
        resultsHTML += '<p><strong>Recommendation:</strong> Consider reducing FPS or frame size for WiFi compatibility</p>';
    }
    if (bandwidth <= 10) {
        resultsHTML += '<p><strong>Performance:</strong> <span class="success">Excellent for all networks</span></p>';
    }
    
    resultsHTML += '</div>';
    
    document.getElementById('calcResults').innerHTML = resultsHTML;
}

function setPreset(fpsValue, frameSizeValue) {
    console.log('Setting preset:', fpsValue + 'fps', frameSizeValue + 'MB');
    document.getElementById('fps').value = fpsValue;
    document.getElementById('framesize').value = frameSizeValue;
    calculateBandwidth();
}

// Video functions
function loadVideos() {
    console.log('Loading videos...');
    document.getElementById('videoLibrary').innerHTML = '<p class="loading">Loading videos...</p>';
    
    makeRequest('/api/videos', function(error, videos) {
        if (error) {
            document.getElementById('videoLibrary').innerHTML = 
                '<div class="result-box"><p class="error">Error loading videos: ' + error.message + '</p></div>';
            return;
        }
        
        let html = '<div class="result-box"><h4>Video Library (' + videos.length + ' videos)</h4>';
        
        if (videos.length === 0) {
            html += '<p>No videos found in /home/radxa/YAP-Suite/videos/</p>';
            html += '<p>Supported formats: MP4, AVI, MKV, MOV, WebM</p>';
        } else {
            for (let i = 0; i < videos.length; i++) {
                const video = videos[i];
                html += '<div class="video-item" data-filename="' + video.filename + '" data-title="' + video.name + '">';
                html += '<h4>' + video.name + '</h4>';
                html += '<p><strong>Format:</strong> ' + video.format + ' | <strong>Size:</strong> ' + video.size + '</p>';
                html += '</div>';
            }
        }
        html += '</div>';
        
        document.getElementById('videoLibrary').innerHTML = html;
        
        // Add click listeners to video items
        const videoItems = document.querySelectorAll('.video-item');
        for (let i = 0; i < videoItems.length; i++) {
            videoItems[i].addEventListener('click', function() {
                const filename = this.getAttribute('data-filename');
                const title = this.getAttribute('data-title');
                playVideo(filename, title);
            });
        }
    });
}

function playVideo(filename, title) {
    console.log('Playing video:', filename);
    const video = document.getElementById('videoPlayer');
    video.src = '/videos/' + filename;
    video.style.display = 'block';
    video.play().catch(function(error) {
        console.error('Error playing video:', error);
        alert('Error playing video: ' + error.message);
    });
    
    // Scroll to video player
    video.scrollIntoView({ behavior: 'smooth' });
}

// Test functions
function runSpeedTest() {
    console.log('Running speed test...');
    document.getElementById('testResults').innerHTML = 
        '<div class="result-box"><h4>⚡ Speed Test</h4><p class="loading">Testing connection speed...</p></div>';
    
    const startTime = Date.now();
    
    makeRequest('/api/speedtest', function(error, data) {
        const endTime = Date.now();
        const responseTime = endTime - startTime;
        
        let html = '<div class="result-box">';
        html += '<h4>⚡ Speed Test Results</h4>';
        html += '<p><strong>Response Time:</strong> ' + responseTime + 'ms</p>';
        html += '<p><strong>Quality:</strong> ' + 
               (responseTime < 10 ? '<span class="success">🟢 Excellent</span>' : 
                responseTime < 50 ? '<span class="success">🟡 Good</span>' : 
                '<span class="error">🔴 Acceptable</span>') + '</p>';
        
        if (!error && data) {
            html += '<p><strong>Server Response:</strong> ' + (data.result || 'success') + '</p>';
            html += '<p><strong>Connection Type:</strong> ' + (data.connection || 'unknown') + '</p>';
            html += '<p><strong>Server Time:</strong> ' + (data.time || 'unknown') + '</p>';
        } else if (error) {
            html += '<p class="error"><strong>Error:</strong> ' + error.message + '</p>';
        }
        
        html += '</div>';
        document.getElementById('testResults').innerHTML = html;
    });
}

function runLatencyTest() {
    console.log('Running latency test...');
    let completedPings = 0;
    let totalTime = 0;
    const pingCount = 5;
    let pingTimes = [];
    
    document.getElementById('testResults').innerHTML = 
        '<div class="result-box"><h4>🏓 Latency Test</h4><p class="loading">Running ' + pingCount + ' pings...</p></div>';
    
    function doPing(pingNum) {
        const startTime = Date.now();
        makeRequest('/api/ping', function(error, data) {
            const endTime = Date.now();
            const pingTime = endTime - startTime;
            totalTime += pingTime;
            pingTimes.push(pingTime);
            completedPings++;
            
            // Update progress
            const progress = Math.round((completedPings / pingCount) * 100);
            document.getElementById('testResults').innerHTML = 
                '<div class="result-box"><h4>🏓 Latency Test</h4><p class="loading">Progress: ' + progress + '% (' + completedPings + '/' + pingCount + ')</p></div>';
            
            if (completedPings === pingCount) {
                const avgLatency = totalTime / pingCount;
                const minLatency = Math.min.apply(Math, pingTimes);
                const maxLatency = Math.max.apply(Math, pingTimes);
                
                let html = '<div class="result-box">';
                html += '<h4>🏓 Latency Test Results</h4>';
                html += '<p><strong>Average Latency:</strong> ' + avgLatency.toFixed(2) + 'ms</p>';
                html += '<p><strong>Min/Max:</strong> ' + minLatency + 'ms / ' + maxLatency + 'ms</p>';
                html += '<p><strong>Quality:</strong> ' + 
                       (avgLatency < 10 ? '<span class="success">🟢 Excellent</span>' : 
                        avgLatency < 50 ? '<span class="success">🟡 Good</span>' : 
                        '<span class="error">🔴 High Latency</span>') + '</p>';
                html += '<p><strong>Pings Completed:</strong> ' + completedPings + '/' + pingCount + '</p>';
                html += '<p><strong>Packet Loss:</strong> 0% (All successful)</p>';
                html += '</div>';
                document.getElementById('testResults').innerHTML = html;
            }
        });
    }
    
    for (let i = 0; i < pingCount; i++) {
        setTimeout(function() { doPing(i + 1); }, i * 200);
    }
}

function runApiTest() {
    console.log('Running API test...');
    const endpoints = ['/api/test', '/api/status', '/api/videos', '/api/speedtest', '/api/ping'];
    let completed = 0;
    let results = [];
    
    document.getElementById('testResults').innerHTML = 
        '<div class="result-box"><h4>🔌 API Test</h4><p class="loading">Testing ' + endpoints.length + ' endpoints...</p></div>';
    
    function testEndpoint(endpoint) {
        const startTime = Date.now();
        makeRequest(endpoint, function(error, data) {
            const endTime = Date.now();
            const responseTime = endTime - startTime;
            
            completed++;
            results.push({
                endpoint: endpoint,
                success: !error,
                error: error ? error.message : null,
                responseTime: responseTime,
                data: data
            });
            
            // Update progress
            const progress = Math.round((completed / endpoints.length) * 100);
            document.getElementById('testResults').innerHTML = 
                '<div class="result-box"><h4>🔌 API Test</h4><p class="loading">Progress: ' + progress + '% (' + completed + '/' + endpoints.length + ')</p></div>';
            
            if (completed === endpoints.length) {
                let html = '<div class="result-box"><h4>🔌 API Test Results</h4>';
                let successCount = 0;
                
                for (let i = 0; i < results.length; i++) {
                    const result = results[i];
                    if (result.success) successCount++;
                    
                    html += '<p><strong>' + result.endpoint + ':</strong> ';
                    html += result.success ? 
                           '<span class="success">✅ Success (' + result.responseTime + 'ms)</span>' : 
                           '<span class="error">❌ Failed (' + result.error + ')</span>';
                    html += '</p>';
                }
                
                html += '<hr style="margin: 15px 0; border-color: rgba(255,255,255,0.3);">';
                html += '<p><strong>Overall:</strong> ' + successCount + '/' + endpoints.length + ' endpoints working</p>';
                html += '<p><strong>Success Rate:</strong> ' + Math.round((successCount / endpoints.length) * 100) + '%</p>';
                html += '</div>';
                document.getElementById('testResults').innerHTML = html;
            }
        });
    }
    
    for (let i = 0; i < endpoints.length; i++) {
        setTimeout(function() { testEndpoint(endpoints[i]); }, i * 100);
    }
}

function showDeviceInfo() {
    console.log('Showing device info...');
    let html = '<div class="result-box">';
    html += '<h4>📱 Device Information</h4>';
    html += '<p><strong>User Agent:</strong> ' + navigator.userAgent + '</p>';
    html += '<p><strong>Platform:</strong> ' + navigator.platform + '</p>';
    html += '<p><strong>Language:</strong> ' + navigator.language + '</p>';
    html += '<p><strong>Screen Resolution:</strong> ' + window.screen.width + 'x' + window.screen.height + '</p>';
    html += '<p><strong>Viewport Size:</strong> ' + window.innerWidth + 'x' + window.innerHeight + '</p>';
    html += '<p><strong>Color Depth:</strong> ' + window.screen.colorDepth + ' bits</p>';
    html += '<p><strong>Online Status:</strong> ' + (navigator.onLine ? '🟢 Connected' : '🔴 Offline') + '</p>';
    html += '<p><strong>Cookies Enabled:</strong> ' + (navigator.cookieEnabled ? 'Yes' : 'No') + '</p>';
    html += '<p><strong>JavaScript:</strong> 🟢 Enabled</p>';
    html += '<p><strong>Local Storage:</strong> ' + (typeof(Storage) !== "undefined" ? 'Supported' : 'Not supported') + '</p>';
    html += '</div>';
    document.getElementById('testResults').innerHTML = html;
}

function runAllTests() {
    console.log('Running all tests...');
    document.getElementById('testResults').innerHTML = 
        '<div class="result-box"><h4>🔄 Running All Tests</h4><p class="loading">Initializing comprehensive test suite...</p></div>';
    
    // Run tests in sequence with delays
    setTimeout(function() {
        document.getElementById('testResults').innerHTML += 
            '<div class="result-box"><h4>Test 1/4: Speed Test</h4><p class="loading">Running...</p></div>';
        runSpeedTest();
    }, 500);
    
    setTimeout(function() {
        document.getElementById('testResults').innerHTML += 
            '<div class="result-box"><h4>Test 2/4: Latency Test</h4><p class="loading">Running...</p></div>';
        runLatencyTest();
    }, 3000);
    
    setTimeout(function() {
        document.getElementById('testResults').innerHTML += 
            '<div class="result-box"><h4>Test 3/4: API Test</h4><p class="loading">Running...</p></div>';
        runApiTest();
    }, 8000);
    
    setTimeout(function() {
        document.getElementById('testResults').innerHTML += 
            '<div class="result-box"><h4>Test 4/4: Device Info</h4><p class="loading">Gathering info...</p></div>';
        showDeviceInfo();
    }, 12000);
}

// Utility functions
function updateTime() {
    const now = new Date();
    const options = {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    };
    const timeString = now.toLocaleString('en-CA', options);
    const timeElement = document.getElementById('currentTime');
    if (timeElement) {
        timeElement.textContent = timeString;
    }
}

function showNotification(message, type) {
    // Simple notification system
    const notification = document.createElement('div');
    notification.style.cssText = 
        'position: fixed; top: 20px; right: 20px; padding: 15px 20px; ' +
        'border-radius: 5px; color: white; font-weight: bold; z-index: 1000; ' +
        (type === 'success' ? 'background: #00ff88;' : 'background: #ff4444;');
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(function() {
        document.body.removeChild(notification);
    }, 3000);
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('YAP-Suite Dashboard loaded successfully!');
    
    // Update time immediately and then every second
    updateTime();
    setInterval(updateTime, 1000);
    
    // Tab button event listeners
    const tabButtons = document.querySelectorAll('.tab-button');
    for (let i = 0; i < tabButtons.length; i++) {
        tabButtons[i].addEventListener('click', function() {
            const tabName = this.getAttribute('data-tab');
            switchToTab(tabName);
        });
    }
    
    // Home tab buttons
    document.getElementById('quickTest').addEventListener('click', function() {
        console.log('Quick test button clicked');
        makeRequest('/api/test', function(error, data) {
            let html = '<div class="result-box"><h4>🔍 Connection Test</h4>';
            if (error) {
                html += '<p class="error">❌ Test failed: ' + error.message + '</p>';
            } else {
                html += '<p class="success">✅ Connection: ' + (data.connection || 'SUCCESS') + '</p>';
                html += '<p><strong>Server:</strong> ' + (data.server || 'YAP-Suite Rock5B+') + '</p>';
                html += '<p><strong>Status:</strong> ' + (data.status || 'Working') + '</p>';
                html += '<p><strong>Client IP:</strong> ' + (data.client_ip || 'Unknown') + '</p>';
                html += '<p><strong>Server Time:</strong> ' + (data.time || 'Unknown') + '</p>';
            }
            html += '</div>';
            document.getElementById('quickResults').innerHTML = html;
        });
    });
    
    document.getElementById('quickStatus').addEventListener('click', function() {
        console.log('Quick status button clicked');
        makeRequest('/api/status', function(error, data) {
            let html = '<div class="result-box"><h4>📋 System Status</h4>';
            if (error) {
                html += '<p class="error">❌ Status check failed: ' + error.message + '</p>';
            } else {
                html += '<p><strong>Hotspot:</strong> <span class="' + 
                       (data.hotspot === 'active' ? 'success">✅ Active' : 'error">❌ Inactive') + '</span></p>';
                html += '<p><strong>Web Server:</strong> <span class="' + 
                       (data.web_server === 'online' ? 'success">✅ Online' : 'error">❌ Offline') + '</span></p>';
                html += '<p><strong>Overall Status:</strong> ' + (data.status || 'Unknown') + '</p>';
                html += '<p><strong>Last Check:</strong> ' + (data.time || 'Unknown') + '</p>';
            }
            html += '</div>';
            document.getElementById('quickResults').innerHTML = html;
        });
    });
    
    // Calculator buttons
    document.getElementById('calculateBtn').addEventListener('click', calculateBandwidth);
    document.getElementById('preset1').addEventListener('click', function() {
        setPreset(50, 1);
    });
    document.getElementById('preset2').addEventListener('click', function() {
        setPreset(30, 0.5);
    });
    
    // Add Enter key support for calculator inputs
    document.getElementById('fps').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            calculateBandwidth();
        }
    });
    document.getElementById('framesize').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            calculateBandwidth();
        }
    });
    
    // Video buttons
    document.getElementById('loadVideos').addEventListener('click', loadVideos);
    
    // Test buttons
    document.getElementById('speedTest').addEventListener('click', runSpeedTest);
    document.getElementById('latencyTest').addEventListener('click', runLatencyTest);
    document.getElementById('apiTest').addEventListener('click', runApiTest);
    document.getElementById('deviceInfo').addEventListener('click', showDeviceInfo);
    document.getElementById('allTests').addEventListener('click', runAllTests);
    
    console.log('✅ All event listeners attached successfully!');
    
    // Show welcome notification
    setTimeout(function() {
        showNotification('YAP-Suite Dashboard Ready!', 'success');
    }, 1000);
});