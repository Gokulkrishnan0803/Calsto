// import React, { useState } from "react";
// import {
//     Card,
//     Button,
//     message,
//     Flex,
//     Input,
//     Grid,
//     Row,
//     Col, Tag
// } from "antd";
// import { ArrowRightOutlined } from "@ant-design/icons";
// import { getBarcodeFlow } from "../../services/api";
// import dayjs from "dayjs";

// export default function ProcessFlow() {
//     const [selectedBarcode, setSelectedBarcode] = useState(null);
//     const [searchBarcode, setSearchBarcode] = useState("");
//     const [loading, setLoading] = useState(false);
//     const [machines, setMachines] = useState([]);
//     const [overAllStatus, setOverAllStatus] = useState("");

//     const handleSearch = () => {
//         if (!searchBarcode.trim()) {
//             message.warning("Please enter a barcode");
//             return;
//         }
//         setSelectedBarcode(searchBarcode);
//         loadDetails(searchBarcode);
//     };

//     const loadDetails = (barcode) => {
//         setLoading(true);

//         getBarcodeFlow({ barcode })
//             .then((res) => {
//                 const rows = res.data?.data;
//                 console.log(rows);
//                 const machines = rows.flatMap((record) => {
//                     setOverAllStatus(record.Overall_Status)
//                     console.log(record.Overall_Status)
//                     return Object.keys(record)
//                         .filter((key) => key.endsWith("_Datetime"))
//                         .map((key) => {
//                             const dateValue = record[key];
//                             const Status = record[key.replace("_Datetime", "_Status")]
//                             const formattedDate = dateValue
//                                 ? dayjs(dateValue.replace("Z", "")).format("DD MMM YYYY, hh:mm a")
//                                 : "Not Run";

//                             return {
//                                 MachineName: key.replace("_Datetime", ""),
//                                 Date_time: formattedDate,
//                                 Status: Status
//                             };
//                         });
//                 });

//                 setMachines(machines || []);
//             })
//             .catch((err) =>
//                 message.error(
//                     err.response?.data?.message || "Error loading barcode trace data"
//                 )
//             )
//             .finally(() => setLoading(false));
//     };

//     const { useBreakpoint } = Grid;

//     const screens = useBreakpoint();

//     const itemsPerRow = screens.xl
//         ? 4
//         : screens.lg
//             ? 3
//             : screens.md
//                 ? 2
//                 : 1;

//     const rows = machines.reduce((acc, _, index) => {
//         if (index % itemsPerRow === 0) {
//             acc.push(machines.slice(index, index + itemsPerRow));
//         }
//         return acc;
//     }, []);
//     return (
//         <div>
//             <Card
//                 className="app_parent_card"
//                 title={
//                     <Flex justify="space-between" align="center">
//                         <div className="page_header_title">Process Flow</div>
//                         <Flex justify="center" align="center" style={{ flex: 1 }} gap="small">
//                             <Input
//                                 placeholder="Enter Barcode"
//                                 value={searchBarcode}
//                                 style={{ width: 400 }}
//                                 onChange={(e) => setSearchBarcode(e.target.value)}
//                                 onPressEnter={handleSearch}
//                             />
//                             <Button
//                                 type="primary"
//                                 onClick={handleSearch}
//                                 disabled={!searchBarcode.trim()}
//                                 loading={loading}
//                             >
//                                 Search
//                             </Button>
//                             <Button
//                                 onClick={() => {
//                                     setSearchBarcode("");
//                                     setSelectedBarcode(null);
//                                     setMachines([]);
//                                 }}
//                             >
//                                 Reset
//                             </Button>
//                         </Flex>
//                     </Flex>
//                 }
//             >
//                 {/* PROCESS FLOW */}
//                 < div
//                     style={{
//                         padding: 10,
//                         background: "#f5f5f5",
//                         borderRadius: 12,
//                         display: "flex",
//                         flexDirection: "column",
//                         gap: "20px"
//                     }}
//                 >
//                     {selectedBarcode && (
//                         <Row
//                             gutter={16}
//                             align="middle"
//                             style={{
//                                 padding: "6px",
//                                 borderRadius: "8px",
//                                 border: overAllStatus === "OK"
//                                     ? " 2px solid rgba(103, 214, 149, 0.87)"
//                                     : "2px solid rgba(239, 114, 114, 0.92)",
//                                 width: "50%",
//                                 margin: "0 auto",
//                             }}
//                         >
//                             <Col span={12}>
//                                 <div style={{ fontSize: 24, textAlign: "center" }}>OverAll Status</div>
//                             </Col>
//                             <Col span={12}>
//                                 <Tag
//                                     color={overAllStatus === "OK" ? "green" : "red"}
//                                     style={{ width: "100%", padding: "10px", textAlign: "center", fontSize: 24 }}
//                                 >
//                                     {overAllStatus === "OK" ? "OK" : "NOT OK"}
//                                 </Tag>
//                             </Col>
//                         </Row>
//                     )}
//                     {
//                         rows.map((row, rowIndex) => {
//                             const isReverse = rowIndex % 2 !== 0;
//                             const orderedRow = isReverse ? [...row].reverse() : row;

//                             return (
//                                 <React.Fragment key={rowIndex}>
//                                     {/* MACHINE ROW */}
//                                     <Row
//                                         gutter={[24, 24]}
//                                         justify={isReverse ? "end" : "start"}
//                                         align="middle"
//                                     >
//                                         {orderedRow.map((machine, index) => {
//                                             const isLast = index === orderedRow.length - 1;

//                                             return (
//                                                 <Col
//                                                     key={index}
//                                                     xs={24}
//                                                     sm={12}
//                                                     md={12}
//                                                     lg={8}
//                                                     xl={6}
//                                                 >
//                                                     <div
//                                                         style={{
//                                                             display: "flex",
//                                                             alignItems: "center",
//                                                         }}
//                                                     >
//                                                         {/* MACHINE CARD */}

//                                                         <div
//                                                             style={{
//                                                                 flex: 1,
//                                                                 padding: "16px 20px",
//                                                                 borderRadius: 14,
//                                                                 textAlign: "center",
//                                                                 fontWeight: 600,
//                                                                 border: machine.Status === "OK"
//                                                                     ? "2px solid #389e0d"
//                                                                     : "2px solid #cf1322",
//                                                                 background: "#fff",
//                                                             }}
//                                                         >
//                                                             <div
//                                                                 style={{
//                                                                     color:
//                                                                         machine.Status === "OK"
//                                                                             ? "#389e0d"
//                                                                             : "#cf1322",
//                                                                     marginBottom: 6,
//                                                                     fontSize: 15,
//                                                                 }}
//                                                             >
//                                                                 {machine.MachineName}
//                                                             </div>

//                                                             <div style={{ fontSize: 14, color: "#666" }}>
//                                                                 {machine.Date_time}
//                                                             </div>
//                                                         </div>

//                                                         {/* HORIZONTAL ARROW */}
//                                                         {!isLast && (
//                                                             <ArrowRightOutlined
//                                                                 style={{
//                                                                     fontSize: 18,
//                                                                     marginLeft: 12,
//                                                                     transform: isReverse
//                                                                         ? "rotate(180deg)"
//                                                                         : "none",
//                                                                     color: "#999",
//                                                                 }}
//                                                             />
//                                                         )}
//                                                     </div>
//                                                 </Col>
//                                             );
//                                         })}
//                                     </Row>

//                                     {/* VERTICAL ARROW BETWEEN ROWS */}
//                                     {rowIndex !== rows.length - 1 && (
//                                         <Row justify={isReverse ? "start" : "end"}>
//                                             <Col style={{ display: "flex", justifyContent: "center" }}>
//                                                 <ArrowRightOutlined
//                                                     style={{
//                                                         fontSize: 18,
//                                                         transform: "rotate(90deg)",
//                                                         color: "#999",
//                                                         padding: "0 100px"
//                                                     }}
//                                                 />
//                                             </Col>
//                                         </Row>
//                                     )}
//                                 </React.Fragment>
//                             );
//                         })
//                     }

//                 </div >
//             </Card >
//         </div >
//     );
// }
import React, { useState } from "react";
import {
    Card,
    Button,
    message,
    Flex,
    Input,
    Grid,
    Row,
    Col, Tag
} from "antd";
import { ArrowRightOutlined } from "@ant-design/icons";
import { getBarcodeFlow } from "../../services/api";
import dayjs from "dayjs";

export default function ProcessFlow() {
    const [selectedBarcode, setSelectedBarcode] = useState(null);
    const [searchBarcode, setSearchBarcode] = useState("");
    const [loading, setLoading] = useState(false);
    const [machines, setMachines] = useState([]);
    const [overAllStatus, setOverAllStatus] = useState("");

    const handleSearch = () => {
        if (!searchBarcode.trim()) {
            message.warning("Please enter a barcode");
            return;
        }
        setSelectedBarcode(searchBarcode);
        loadDetails(searchBarcode);
    };

    const loadDetails = (barcode) => {
        setLoading(true);

        getBarcodeFlow({ barcode })
            .then((res) => {
                const rows = res.data?.data;

                const machines = rows.flatMap((record) => {
                    setOverAllStatus(record.Overall_Status);

                    // 1️⃣ Build complete machine list with id, type, datetime
                    const allMachines = Object.keys(record)
                        .filter((key) => key.endsWith("_Id"))
                        .map((idKey) => {
                            const base = idKey.replace("_Id", "");

                            return {
                                MachineName: base.replace(/\r\n/g, "").trim(),
                                id: record[idKey],
                                type: record[`${base}_Type`],
                                datetime: record[`${base}_Datetime`],
                                status: record[`${base}_Status`],
                            };
                        })
                        .sort((a, b) => a.id - b.id); // keep machine order
console.log(allMachines)
                    // 2️⃣ Find last SPM machine WITH datetime
                    const lastSPM = allMachines
                        .filter((m) => m.type === "SPM" && m.datetime)
                        .pop(); // last valid SPM

                    const lastSPMId = lastSPM?.id || 0;

                    // 3️⃣ Apply RUN logic & format
                    return allMachines.map((m) => {
                        const formattedDate = m.datetime
                            ;

                        return {
                            MachineName: m.MachineName,
                            Date_time: formattedDate,
                            Status: m.id <= lastSPMId ? "RUN" : m.status,
                        };
                    });
                });
                console.log(machines)
                setMachines(machines || []);
            })
            .catch((err) =>
                message.error(
                    err.response?.data?.message || "Error loading barcode trace data"
                )
            )
            .finally(() => setLoading(false));
    };

    const { useBreakpoint } = Grid;

    const screens = useBreakpoint();

    const itemsPerRow = screens.xl
        ? 4
        : screens.lg
            ? 3
            : screens.md
                ? 2
                : 1;

    const rows = machines.reduce((acc, _, index) => {
        if (index % itemsPerRow === 0) {
            acc.push(machines.slice(index, index + itemsPerRow));
        }
        return acc;
    }, []);
    return (
        <div>
            <Card
                className="app_parent_card"
                title={
                    <Flex justify="center" align="center" gap="small">
                        <Input
                            placeholder="Enter Barcode"
                            value={searchBarcode}
                            style={{ width: 400 }}
                            onChange={(e) => setSearchBarcode(e.target.value)}
                            onPressEnter={handleSearch}
                        />
                        <Button
                            type="primary"
                            onClick={handleSearch}
                            disabled={!searchBarcode.trim()}
                            loading={loading}
                        >
                            Search
                        </Button>
                        <Button
                            onClick={() => {
                                setSearchBarcode("");
                                setSelectedBarcode(null);
                                setMachines([]);
                            }}
                        >
                            Reset
                        </Button>
                    </Flex>
                }
            >
                {/* PROCESS FLOW */}
                <div
                    style={{
                        padding: 10,
                        background: "#f5f5f5",
                        borderRadius: 12,
                        display: "flex",
                        flexDirection: "column",
                        gap: "20px"
                    }}
                >
                    {selectedBarcode && (
                        <Row
                            gutter={16}
                            align="middle"
                            style={{
                                padding: "6px",
                                borderRadius: "8px",
                                border: overAllStatus === "OK"
                                    ? " 2px solid rgba(103, 214, 149, 0.87)"
                                    : "2px solid rgba(239, 114, 114, 0.92)",
                                width: "50%",
                                margin: "0 auto",
                            }}
                        >
                            <Col span={12}>
                                <div style={{ fontSize: 24, textAlign: "center" }}>OverAll Status</div>
                            </Col>
                            <Col span={12}>
                                <Tag
                                    color={overAllStatus === "OK" ? "green" : "red"}
                                    style={{ width: "100%", padding: "10px", textAlign: "center", fontSize: 24 }}
                                >
                                    {overAllStatus === "OK" ? "OK" : "NOT OK"}
                                </Tag>
                            </Col>
                        </Row>
                    )}
                    {rows.map((row, rowIndex) => {
                        const isReverse = rowIndex % 2 !== 0;
                        const orderedRow = isReverse ? [...row].reverse() : row;

                        return (
                            <React.Fragment key={rowIndex}>
                                {/* MACHINE ROW */}
                                <Row
                                    gutter={[24, 24]}
                                    justify={isReverse ? "end" : "start"}
                                    align="middle"
                                >
                                    {orderedRow.map((machine, index) => {
                                        const isLast = index === orderedRow.length - 1;

                                        return (
                                            <Col
                                                key={index}
                                                xs={24}
                                                sm={12}
                                                md={12}
                                                lg={8}
                                                xl={6}
                                            >
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        alignItems: "center",
                                                    }}
                                                >
                                                    {/* MACHINE CARD */}

                                                    <div
                                                        style={{
                                                            flex: 1,
                                                            padding: "16px 20px",
                                                            borderRadius: 14,
                                                            textAlign: "center",
                                                            fontWeight: 600,
                                                            border:
                                                                ((!machine.Date_time && machine.Status === null) || (!machine.Date_time && machine.Status === undefined))
                                                                    ? "2px solid #cf1313"
                                                                    : (!machine.Date_time && machine.Status === "RUN")
                                                                        ? "2px solid #2314fa"
                                                                        : "2px solid #389e0d",
                                                            background: "#fff",
                                                        }}
                                                    >
                                                        <div
                                                            style={{
                                                                color:
                                                                    ((!machine.Date_time && machine.Status === null) || (!machine.Date_time && machine.Status === undefined))
                                                                        ? "#cf1313"
                                                                        : (!machine.Date_time && machine.Status === "RUN")
                                                                            ? " #2314fa"
                                                                            : "#389e0d",
                                                                marginBottom: 6,
                                                                fontSize: 15,
                                                            }}
                                                        >
                                                            {machine.MachineName}
                                                        </div>
                                                        {
                                                            (!machine.Date_time && machine.Status === "NOTOK") ? (
                                                                <div style={{ fontSize: 14, color: "#666" }}>
                                                                    Not Run
                                                                </div>
                                                            ) : (!machine.Date_time && machine.Status === "RUN") ? (
                                                                <div style={{ fontSize: 14, color: "#666" }}>
                                                                    Runned Without Barcode
                                                                </div>
                                                            ) : (
                                                                <div style={{ fontSize: 14, color: "#666" }}>
                                                                    {dayjs(machine.Date_time.replace("Z", "")).format("DD MMM YYYY, hh:mm a")}
                                                                </div>

                                                                
                                                            )
                                                        }
                                                    </div>

                                                    {/* HORIZONTAL ARROW */}
                                                    {!isLast && (
                                                        <ArrowRightOutlined
                                                            style={{
                                                                fontSize: 18,
                                                                marginLeft: 12,
                                                                transform: isReverse
                                                                    ? "rotate(180deg)"
                                                                    : "none",
                                                                color: "#999",
                                                            }}
                                                        />
                                                    )}
                                                </div>
                                            </Col>
                                        );
                                    })}
                                </Row>

                                {/* VERTICAL ARROW BETWEEN ROWS */}
                                {rowIndex !== rows.length - 1 && (
                                    <Row justify={isReverse ? "start" : "end"}>
                                        <Col style={{ display: "flex", justifyContent: "center" }}>
                                            <ArrowRightOutlined
                                                style={{
                                                    fontSize: 18,
                                                    transform: "rotate(90deg)",
                                                    color: "#999",
                                                    padding: "0 100px"
                                                }}
                                            />
                                        </Col>
                                    </Row>
                                )}
                            </React.Fragment>
                        );
                    })}

                </div>
            </Card>
        </div>
    );
}