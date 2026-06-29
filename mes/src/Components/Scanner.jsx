import React, { useEffect } from "react";
import { Html5QrcodeScanner , Html5QrcodeScanType } from "html5-qrcode";
import { Modal, Button, Typography } from "antd";

const { Title } = Typography;

export default function Scanner({ open, onScanSuccess, onClose }) {
    useEffect(() => {
        if (!open) return;

        const scanner = new Html5QrcodeScanner("reader", {
            fps: 15,
            qrbox: { width: 250, height: 250 },
            // supportedScanTypes: [Html5QrcodeScanType.SCAN_TYPE_CAMERA], // 👈 Only camera
        });

        scanner.render(
            (decodedText) => {
                onScanSuccess(decodedText); // send scanned value back
                onClose(); // close after success
            },
            () => { }
        );

        return () => {
            scanner.clear();
        };
    }, [open, onScanSuccess, onClose]);

    return (
        <Modal
            title={<Title level={5}>Scan QR / Barcode</Title>}
            open={open}
            onCancel={onClose}
            footer={[
                <Button key="cancel" onClick={onClose}>
                    Cancel
                </Button>,
            ]}
            centered
           
        >
            <div
                id="reader"
                style={{
                    width: "100%",
                    maxWidth: 350,
                    margin: "0 auto",
                }}
            ></div>
        </Modal>
    );
}
