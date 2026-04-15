import React, { useState, useEffect, useRef } from 'react';
import { Scanner } from '@yudiel/react-qr-scanner';
import { markAttendance } from '../services/api';
import toast, { Toaster } from 'react-hot-toast';
import { motion } from 'framer-motion';

const ScannerKiosk = () => {
    const [lastScanned, setLastScanned] = useState(null);
    const [cameraError, setCameraError] = useState(null);
    const [scanOverlay, setScanOverlay] = useState(null); // { type: 'in' | 'out', name: string }

    const beepSound = useRef(null);

    useEffect(() => {
        // Prepare beep sound
        beepSound.current = new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg');
        beepSound.current.volume = 0.5;
    }, []);

    const playBeep = () => {
        if (beepSound.current) {
            beepSound.current.currentTime = 0;
            beepSound.current.play().catch(e => console.log("Audio play blocked by browser", e));
        }
    };

    const triggerOverlay = (status, name) => {
        const type = status === 'In' ? 'in' : 'out';
        setScanOverlay({ type, name });
        setTimeout(() => setScanOverlay(null), 3000);
    };

    const onScan = async (result) => {
        if (result && result.length > 0) {
            let rawName = result[0].rawValue;
            
            // Try to parse if it's JSON from our new QR Generator
            try {
                const parsed = JSON.parse(rawName);
                if (parsed.name) rawName = parsed.name;
            } catch(e) {
                // It's just a raw string
            }

            if (rawName === lastScanned) return; // Basic debounce
            
            setLastScanned(rawName);
            playBeep(); // Beep immediately on detection

            try {
                const response = await markAttendance(rawName);
                if (response.message && response.message.includes('Cooldown')) {
                    // Do nothing for cooldown
                } else if (response.status) {
                    // Trigger massive full-screen overlay Instead of just a toast
                    triggerOverlay(response.status, rawName);
                    
                    // reset last scanned after a bit to allow scanning again
                    setTimeout(() => setLastScanned(null), 4000);
                }
            } catch (error) {
                toast.error("Failed to mark attendance.");
            }
        }
    };

    const handleError = (error) => {
        console.error("Camera Error:", error);
        if (error?.message?.includes("Permission")) {
            setCameraError("Camera permission denied. Please allow camera access in your browser.");
        } else if (error?.name === "NotAllowedError") {
            setCameraError("Camera permission denied. Please click the icon in your address bar to allow.");
        } else {
            setCameraError(error?.message || "Could not start camera. Please check if your webcam is connected or being used by another app.");
        }
    };

    return (
        <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="kiosk-container"
        >
            <Toaster position="top-center" reverseOrder={false} />

            {/* Massive Success Overlays */}
            {scanOverlay && (
                <div className={`scan-overlay ${scanOverlay.type === 'in' ? 'overlay-in' : 'overlay-out'}`}>
                    <motion.div 
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="overlay-content"
                    >
                        <div className="overlay-icon">
                            {scanOverlay.type === 'in' ? '✅' : '👋'}
                        </div>
                        <h1>{scanOverlay.type === 'in' ? 'ACCESS GRANTED' : 'PROCEED TO EXIT'}</h1>
                        <h2>{scanOverlay.name}</h2>
                        <p>{scanOverlay.type === 'in' ? 'Checked In successfully' : 'Checked Out successfully'}</p>
                    </motion.div>
                </div>
            )}

            <div className="kiosk-header">
                <h2>📸 Scanner Kiosk</h2>
                <p>Please show your QR Code to the camera</p>
            </div>
            
            <div className="scanner-viewport">
                {/* Sci-Fi Overlay Elements */}
                <div className="scanner-ui-overlay">
                    <div className="reticle top-left"></div>
                    <div className="reticle top-right"></div>
                    <div className="reticle bottom-left"></div>
                    <div className="reticle bottom-right"></div>
                    <div className="scan-line"></div>
                </div>

                {cameraError ? (
                    <div className="camera-error" style={{padding: '2rem', textAlign: 'center', color: '#ef4444', backgroundColor: '#fef2f2', borderRadius: '12px'}}>
                        <h3>⚠️ Camera Error</h3>
                        <p>{cameraError}</p>
                        <button onClick={() => window.location.reload()} style={{marginTop: '1rem'}} className="btn-primary">
                            Reload Page
                        </button>
                    </div>
                ) : (
                    <Scanner
                        onScan={onScan}
                        onError={handleError}
                        components={{
                            audio: false,
                            onOff: true,
                            finder: true
                        }}
                    />
                )}
            </div>
        </motion.div>
    );
};

export default ScannerKiosk;
