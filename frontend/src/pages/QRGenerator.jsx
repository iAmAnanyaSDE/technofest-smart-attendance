import React, { useState, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { motion } from 'framer-motion';

const QRGenerator = () => {
    const [name, setName] = useState('');
    const qrRef = useRef(null);

    const handlePrint = () => {
        window.print();
    };

    return (
        <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="generator-container"
        >
            <div className="generator-card">
                <h2>🪪 IEEE Member ID</h2>
                <p>Generate secure access pass for TECHNOFEST 2K26</p>
                
                <div className="input-group">
                    <input 
                        type="text" 
                        placeholder="Enter Full Name" 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="name-input"
                        autoFocus
                    />
                </div>

                <div className="id-card-preview print-section holographic-card" ref={qrRef}>
                    <div className="hologram-glare"></div>
                    <div className="id-header">TECHNOFEST 2K26</div>
                    <div className="id-body">
                        {name ? (
                            <QRCodeSVG 
                                value={JSON.stringify({
                                    id: `TF-${Math.floor(Math.random() * 10000)}`,
                                    name: name,
                                    role: "Participant"
                                })} 
                                size={180}
                                bgColor={"#ffffff"}
                                fgColor={"#1e293b"}
                                level={"H"}
                            />
                        ) : (
                            <div className="qr-placeholder">Type Name</div>
                        )}
                    </div>
                    <div className="id-footer">
                        <h3>{name || "ATTENDEE NAME"}</h3>
                        <span>IEEE Student Branch</span>
                    </div>
                </div>

                <button 
                    onClick={handlePrint} 
                    className="btn-primary"
                    disabled={!name}
                    style={{marginTop: '2rem', width: '100%'}}
                >
                    🖨️ Print ID Card
                </button>
            </div>
        </motion.div>
    );
};

export default QRGenerator;
