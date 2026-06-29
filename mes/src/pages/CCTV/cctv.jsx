import { Button, Tooltip } from "antd";
import { d22cameras, psicamcameras, psiuppercameras } from "./cameras";
import { useState,useEffect } from "react";
import '../../styles/app.css'

export default function CCTV() {
    // const CCTVUrl = "https://www.craftsmanautomation.com/";
    {/* <iframe
                src={CCTVUrl}
                style={{
                    width: '100%',
                    height: '100%',
                    border: 'none', 
                    display: 'block'
                }}
                title="CCTV Feed"
            />
    */}
    const companyButtonMap = {
        "1": d22cameras,
        "2": psicamcameras,
        "3": psiuppercameras
    };
    const [visibleButtons, setVisibleButtons] = useState([]);
    let current_company_id = sessionStorage.getItem("current_company_id");
    useEffect(() => {
        setVisibleButtons([]);

        const timer = setTimeout(() => {
            setVisibleButtons(companyButtonMap[current_company_id] || []);
        }, 300); 

        return () => clearTimeout(timer);
    }, [current_company_id]);

    const buttons = visibleButtons;


    return (
        <div style={{ width: '100%', height: '86vh', margin: 0, padding: 0 }}>
            <div
                style={{
                    width: "100%",
                    height: "86vh",
                    display: "flex",
                    flexWrap: 'wrap',
                    justifyContent: "center",
                    gap: "20px",
                    padding: "15px"
                }}
            >
                {buttons.length === 0 ? (
                    <p
                        style={{
                            marginTop: "40px",
                            fontSize: "18px",
                            color: "#888"
                        }}
                    >
                        No cameras added
                    </p>
                ) : (

                    buttons.map((item) => (

                        <Tooltip key={item.id} title={item.title} placement="top">
                            <div
                                onClick={() => window.open(item.link, "_blank")}
                                style={{
                                    height: "250px",
                                    width: '300px',
                                    padding: 0,
                                    borderRadius: '15px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '10px',
                                    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)'
                                }}
                                className="camera-card"
                            >
                                <img
                                    src={item.img}
                                    alt={item.title}
                                    style={{
                                        width: "100%",
                                        height: "100%",
                                        objectFit: "cover",
                                        borderRadius: '15px'
                                    }}
                                />
                                <p style={{ textAlign: 'center' }}>{item.title}</p>
                            </div>
                        </Tooltip>
                    ))
                )
                }
            </div>
        </div>
    );
}