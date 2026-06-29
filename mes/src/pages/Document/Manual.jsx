import React, { useEffect } from "react";
import {Card} from 'antd';
const Manual = () => {
    const fileUrl = 'pdf/D22OverAll.pdf';

    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
                e.preventDefault();
                alert('Printing is disabled for this PDF.');
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // Hide toolbar
    const pdfUrl = `${fileUrl}#toolbar=0`;

    return (
        <Card
             title={
                <div style={{ display: "flex", justifyContent: "space-between", }}>
                    <div className="page_header_title">
                        Manual
                    </div>
                </div>
            }
        >
            <div style={{
                border: '1px solid #ccc',
                borderRadius: '8px',
                padding: '16px',
                maxWidth: '100%',
                margin: 'auto',
                height: '500px',
                overflow: 'hidden'
            }}>
                <iframe
                    src={pdfUrl}
                    width="99%"
                    height="100%"
                    style={{ border: 'none' }}
                    title="Manual PDF Viewer"
                />
            </div>
        </Card>
    );
};

export default Manual;