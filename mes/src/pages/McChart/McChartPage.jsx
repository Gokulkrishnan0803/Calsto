// src/pages/McChartPage.jsx
import React, { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import {
    Button,
    Card,
    Tooltip,
    message,
    Empty,
    Row,
    Flex,
    Col,
    Dropdown,
    Spin,
} from "antd";
import { FilterOutlined, DownloadOutlined } from "@ant-design/icons";
import ReactDOM from "react-dom";
import { Line, Column } from "@ant-design/plots";
import dayjs from "dayjs";
import customParseFormat from 'dayjs/plugin/customParseFormat';
import {
    GetMachinePerformance,
    GetMachineProduction,
    GetMachineAlarmTop5,
    GetMachineIdleTop5,
    GetMachineList
} from "../../services/api";

import FilterPopup from "./FilterPopup";

dayjs.extend(customParseFormat);


/* ------------------------------------------------------------
   COMMON RENDER CHART TEMPLATE (GLOBAL FOR ALL 4 CHARTS)
------------------------------------------------------------- */

const CustomColor = ['#ff9a1f', '#00954a', '#7460eb', '#e7c450', '#a4df56'];

function RenderChart({ chartObj, chartRefs }) {
    if (!chartObj) return <Empty description="select filter to view" />;
    if (!chartObj?.chart || !chartObj?.chart?.length) return <Empty description="no data to show chart" />

    const size = 0;
    const labelFont = 12;
    const legendFont = 12;
    const XlabelFont = 10;
    const YlabelFont = 10;
    const DY = 15;
    const typeKey = chartObj.chart_def.type_key;
    const hasLegendName = chartObj.chart?.length && chartObj.chart[0]?.legendName;

    const config = {
        data: chartObj.chart || [],
        xField: chartObj.chart_def.x_key,
        yField: chartObj.chart_def.y_key,
        axis: {
            x: {
                title: chartObj.chart_def.x_label,
                labelFontSize: XlabelFont + size,
                titleFontSize: labelFont + size,
            },
            y: {
                title: chartObj.chart_def.y_label,
                labelFontSize: YlabelFont + size,
                titleFontSize: labelFont + size,
            }
        },

        scale: {
            color: {
                type: "ordinal",
                range: CustomColor,
            },
        },

        interaction: { brushXFilter: true },

        smooth: true,
        point: { size: 5, shape: "circle" },

        seriesField: chartObj.chart_def.type_key || "",
        colorField: hasLegendName ? "legendName" : typeKey,
        legend: {
            color: {
                position: "top",
                itemLabelFontSize: legendFont,
                itemMarkerSize: legendFont,
            }
        },

        label: [
            {
                text: chartObj.chart_def.y_key,
                style: { dy: -DY, fontSize: labelFont, fontWeight: "bold" },
                transform: [{ type: "overlapDodgeY" }]
            }
        ],

    };

    // Auto-detect type
    return chartObj.chart_type === "column" ? (
        <Column {...config} />
    ) : (
        <Line {...config} />
    );
}

/* ------------------------------------------------------------
   MAIN PAGE COMPONENT
------------------------------------------------------------- */
export default function McChartPage({ navigate }) {
    const location = useLocation();
    const [OpenFilter, setOpenFilter] = useState(false);
    const [FilterData, setFilterData] = useState(null);

    const [machineList, setMachineList] = useState([]);
    const [selectedMachineId, setSelectedMachineId] = useState(null);
    const [selectedMachineName, setSelectedMachineName] = useState(null);

    const chartRefs = useRef({});

    // Final chartObj for both charts
    const [performanceObj, setPerformanceObj] = useState(null);
    const [productionObj, setProductionObj] = useState(null);

    const [perfLoading, setPerfLoading] = useState(false);
    const [prodLoading, setProdLoading] = useState(false);


    const [alarmObj, setAlarmObj] = useState(null);
    const [idleObj, setIdleObj] = useState(null);

    const [alarmLoading, setAlarmLoading] = useState(false);
    const [idleLoading, setIdleLoading] = useState(false);

    /* ------------------------------------------------------------
       Download Chart
    ------------------------------------------------------------- */
    const downloadChartImage = (chartId) => {
        const container = chartRefs.current[chartId];
        if (!container) return;

        const canvas = container.querySelector("canvas");
        if (!canvas) return;

        const exportCanvas = document.createElement("canvas");
        exportCanvas.width = canvas.width;
        exportCanvas.height = canvas.height;

        const ctx = exportCanvas.getContext("2d");

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

        ctx.drawImage(canvas, 0, 0);

        const link = document.createElement("a");
        link.download = `chart-${chartId}.png`;
        link.href = exportCanvas.toDataURL("image/png");
        link.click();
    };

    /* ------------------------------------------------------------
       INITIAL Machine List Load for Filter
    ------------------------------------------------------------- */

    useEffect(() => {
        loadMachineList();
    }, []);



    /* ------------------------------------------------------------
         Machine List import
    ------------------------------------------------------------- */

    const loadMachineList = () => {
        GetMachineList()
            .then(res => {
                const list = res.data?.data || [];
                setMachineList(list);


            })
            .catch(() => message.error("Error loading machine list"));
    };


    /* ------------------------------------------------------------
       LOAD MACHINE PERFORMANCE → BUILD CHARTOBJ
    ------------------------------------------------------------- */
    const loadPerformanceChart = (from, to, machineId) => {
        if (!machineId) return;
        setPerfLoading(true);

        GetMachinePerformance({ machine_id: machineId, from_date: from, to_date: to })
            .then((res) => {
                const raw = res.data?.data || [];

                const rows = raw.flatMap((r) => {
                    const d = dayjs(r.Date_time).format("YYYY-MM-DD");
                    return [
                        { date: d, value: r.Running, series: "Running" },
                        { date: d, value: r.Loading, series: "Loading" },
                        { date: d, value: r.Idle, series: "Idle" },
                        { date: d, value: r.Error, series: "Error" },
                        { date: d, value: r.Manual, series: "Manual" },
                        { date: d, value: r.Disconnect, series: "Disconnect" },
                    ];
                });
                const totals = rows.reduce((acc, cur) => {
                    acc[cur.series] = (acc[cur.series] || 0) + Number(cur.value || 0);
                    return acc;
                }, {});

                const updatedRows = rows.map(item => ({
                    ...item,
                    legendName: `${item.series} (${totals[item.series] ?? 0})`
                }));

                setPerformanceObj({
                    report_id: "perf_chart",
                    chart_type: "line",
                    totals: totals,
                    chart_def: {
                        x_key: "date",
                        y_key: "value",
                        type_key: "series",
                        x_label: "Date",
                        y_label: "Minutes"
                    },

                    chart: updatedRows
                });
            })
            .finally(() => setPerfLoading(false));
    };

    /* ------------------------------------------------------------
       LOAD Prodduction PERFORMANCE → BUILD CHARTOBJ
    ------------------------------------------------------------- */

    const loadProductionChart = (from, to, top = 5, machineId) => {
        if (!machineId) return;
        setProdLoading(true);

        GetMachineProduction({
            machine_id: machineId,
            from_date: from,
            to_date: to,
            top: top
        })
            .then((res) => {
                const raw = res.data?.data || [];
                const fromDate = dayjs(from, "DD-MM-YYYY HH:mm");
                const toDate = dayjs(to, "DD-MM-YYYY HH:mm");
                const isSingleDay = fromDate.isSame(toDate, "day");

                let rows;

                if (isSingleDay) {
                    // ---------------- HOURLY PRODUCTION ----------------
                    rows = raw.map((item) => ({
                        hour: item.hour,        // X-axis
                        value: item.count,
                        series: "Count"
                    }));
                    const totals = rows.reduce((acc, cur) => {
                        acc[cur.series] = (acc[cur.series] || 0) + Number(cur.value || 0);
                        return acc;
                    }, {});

                    const updatedRows = rows.map(item => ({
                        ...item,
                        legendName: `${item.series} (${totals[item.series] ?? 0})`
                    }));

                    setProductionObj({
                        report_id: "prod_chart",
                        chart_type: "column",
                        chart_def: {
                            x_key: "hour",
                            y_key: "value",
                            type_key: "series",
                            x_label: "Hour",
                            y_label: "Count",
                        },
                        chart: updatedRows
                    });

                } else {
                    // ---------------- DAILY PRODUCTION ----------------
                    rows = raw.map((item) => ({
                        date: dayjs(item.date).format("YYYY-MM-DD"),
                        value: item.count,
                        series: "Count"
                    }));
                    const totals = rows.reduce((acc, cur) => {
                        acc[cur.series] = (acc[cur.series] || 0) + Number(cur.value || 0);
                        return acc;
                    }, {});

                    const updatedRows = rows.map(item => ({
                        ...item,
                        legendName: `${item.series} (${totals[item.series] ?? 0})`
                    }));

                    setProductionObj({
                        report_id: "prod_chart",
                        chart_type: "column",
                        chart_def: {
                            x_key: "date",
                            y_key: "value",
                            type_key: "series",
                            x_label: "Date",
                            y_label: "Count",
                        },
                        chart: updatedRows
                    });
                }
            })
            .finally(() => setProdLoading(false));
    };


    /* ------------------------------------------------------------
       Alarm Machine
    ------------------------------------------------------------- */


    const loadTopAlarmChart = (from, to, machineId) => {
        if (!machineId) return;
        setAlarmLoading(true);

        GetMachineAlarmTop5({
            machine_id: machineId,
            from_date: from,
            to_date: to,
            top: 5
        })
            .then((res) => {
                const raw = res.data?.data || [];

                const rows = raw.map((item) => ({
                    label: item.Message,
                    value: item.TotalDuration,
                    series: "Minutes"
                }));
                const totals = rows.reduce((acc, cur) => {
                    acc[cur.series] = (acc[cur.series] || 0) + Number(cur.value || 0);
                    return acc;
                }, {});

                const updatedRows = rows.map(item => ({
                    ...item,
                    legendName: `${item.series} (${totals[item.series] ?? 0})`
                }));

                setAlarmObj({
                    report_id: "alarm_chart",
                    chart_type: "column",

                    chart_def: {
                        x_key: "label",
                        y_key: "value",
                        type_key: "series",
                        x_label: "Message",
                        y_label: "Minutes",
                    },

                    chart: updatedRows
                });
            })
            .finally(() => setAlarmLoading(false));
    };


    /* ------------------------------------------------------------
       top idle
    ------------------------------------------------------------- */

    const loadTopIdleChart = (from, to, machineId) => {

        if (!machineId) return;
        setIdleLoading(true);

        GetMachineIdleTop5({
            machine_id: machineId,
            from_date: from,
            to_date: to,
            top: 5
        })
            .then((res) => {
                const raw = res.data?.data || [];

                const rows = raw.map((item) => ({
                    label: item.IdleReason,
                    value: item.TotalDuration,
                    series: "Minutes"
                }));
                const totals = rows.reduce((acc, cur) => {
                    acc[cur.series] = (acc[cur.series] || 0) + Number(cur.value || 0);
                    return acc;
                }, {});

                const updatedRows = rows.map(item => ({
                    ...item,
                    legendName: `${item.series} (${totals[item.series] ?? 0})`
                }));

                setIdleObj({
                    report_id: "idle_chart",
                    chart_type: "column",

                    chart_def: {
                        x_key: "label",
                        y_key: "value",
                        type_key: "series",
                        x_label: "Message",
                        y_label: "Minutes",
                    },

                    chart: updatedRows
                });
            })
            .finally(() => setIdleLoading(false));
    };

    /* ------------------------------------------------------------
       FILTER CLOSE → LOAD BOTH CHARTS
    ------------------------------------------------------------- */
    const HandleCloseFilter = (f) => {
        setOpenFilter(false);
        if (!f) return;

        setFilterData(f);
        setSelectedMachineId(f.machine_id);
        const selectedMachine = machineList?.find(m => Number(m.MachineId) === Number(f.machine_id))?.MachineName || "";
        setSelectedMachineName(selectedMachine);
        loadPerformanceChart(f.from_date, f.to_date, f.machine_id);
        loadProductionChart(f.from_date, f.to_date, 10, f.machine_id);
        loadTopAlarmChart(f.from_date, f.to_date, f.machine_id);
        loadTopIdleChart(f.from_date, f.to_date, f.machine_id);
    };

    useEffect(() => {
        const machine_id = window.location.search?.split('=')?.[1];
        if (!machine_id) {
            setOpenFilter(true);
        } else {
            const today = dayjs().format("DD-MM-YYYY");
            console.log("today", today);
            const from = dayjs().startOf("day").format("DD-MM-YYYY HH:mm");
            const to = dayjs().endOf("day").format("DD-MM-YYYY HH:mm");
            const selectedMachine = machineList?.find(m => Number(m.MachineId) === Number(machine_id))?.MachineName || ""
            setSelectedMachineId(machine_id);
            setSelectedMachineName(selectedMachine);
            console.log(selectedMachineName);
            loadPerformanceChart(from, to, machine_id);
            loadProductionChart(from, to, 10, machine_id);
            loadTopAlarmChart(from, to, machine_id);
            loadTopIdleChart(from, to, machine_id);
            // setFilterData({ machine_id, from_date: today, to_date: today });
        }
    }, [machineList])
    let today = dayjs().format("DD-MM-YYYY HH:mm") || '';
    return (
        <Card
            className="app_parent_card"
            title={
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <div className="page_header_title">
                        Machine Performance {selectedMachineName ? `(${selectedMachineName})` : ""}
                    </div>

                    <div style={{ display: "flex", gap: 10 }}>
                        <Tooltip title="Filters">
                            <Button type="primary" shape="circle" onClick={() => setOpenFilter(true)}>
                                <FilterOutlined />
                            </Button>
                        </Tooltip>
                    </div>
                </div>
            }
        >


            <Row gutter={[16, 16]}>
                <Col
                    key="1_mc_chart"
                    xs={24}
                    sm={24}
                    md={12}
                    lg={12}
                    xl={12}
                >

                    <Card
                        style={{
                            border: "1px solid #b3b3b3",
                            boxShadow: "1px 2px 5px 0px #b3b3b3",
                        }}
                        title={
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Flex justify="space-between" align="center" wrap>
                                    {/* Title block */}
                                    <div style={{ flex: "1 1 auto", minWidth: 0 }}>
                                        <div>Machine Performance Data in Minutes</div>
                                        <div
                                            style={{
                                                fontSize: "12px",
                                                color: "#666",
                                                fontWeight: "normal",
                                                whiteSpace: "nowrap",
                                                overflow: "hidden",
                                                textOverflow: "ellipsis",
                                            }}
                                        >
                                            {((FilterData?.from_date && FilterData?.to_date) && `${FilterData?.from_date} → ${FilterData?.to_date}`) || `${today}`}
                                        </div>
                                    </div>
                                </Flex>
                                <Tooltip title="Download Chart">
                                    <Button
                                        shape="circle"
                                        onClick={() => downloadChartImage(performanceObj?.report_id)}
                                        size="small"
                                        type="default"
                                    >
                                        <DownloadOutlined />
                                    </Button>
                                </Tooltip>

                            </div>
                        }

                    >
                        <div ref={(el) => (chartRefs.current[performanceObj?.report_id] = el)} style={{ height: 300, overflow: "hidden" }}>
                            {perfLoading ? <Spin size="large" tip="Loading..." style={{ width: "100%" }} /> : <RenderChart chartObj={performanceObj} chartRefs={chartRefs} />}
                        </div>

                    </Card>

                </Col>

                <Col
                    key="2_mc_chart"
                    xs={24}
                    sm={24}
                    md={12}
                    lg={12}
                    xl={12}
                >

                    <Card
                        style={{
                            border: "1px solid #b3b3b3",
                            boxShadow: "1px 2px 5px 0px #b3b3b3",
                        }}
                        title={
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Flex justify="space-between" align="center" wrap>
                                    {/* Title block */}
                                    <div style={{ flex: "1 1 auto", minWidth: 0 }}>
                                        <div>Machine Production Performances</div>
                                        <div
                                            style={{
                                                fontSize: "12px",
                                                color: "#666",
                                                fontWeight: "normal",
                                                whiteSpace: "nowrap",
                                                overflow: "hidden",
                                                textOverflow: "ellipsis",
                                            }}
                                        >
                                            {((FilterData?.from_date && FilterData?.to_date) && `${FilterData?.from_date} → ${FilterData?.to_date}`) || `${today}`}
                                        </div>
                                    </div>
                                </Flex>
                                <Tooltip title="Download Chart">
                                    <Button
                                        shape="circle"
                                        onClick={() => downloadChartImage(productionObj?.report_id)}
                                        size="small"
                                        type="default"
                                    >
                                        <DownloadOutlined />
                                    </Button>
                                </Tooltip>
                            </div>

                        }

                    >
                        <div ref={(el) => (chartRefs.current[productionObj?.report_id] = el)}
                            style={{ height: 300, overflow: "hidden" }}>

                            {prodLoading ? <Spin size="large" tip="Loading..." style={{ width: "100%" }} /> : <RenderChart chartObj={productionObj} chartRefs={chartRefs} />}
                        </div>
                    </Card>

                </Col>

                <Col
                    key="3_mc_chart"
                    xs={24}
                    sm={24}
                    md={12}
                    lg={12}
                    xl={12}
                >

                    <Card
                        style={{
                            border: "1px solid #b3b3b3",
                            boxShadow: "1px 2px 5px 0px #b3b3b3",
                        }}
                        title={
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Flex justify="space-between" align="center" wrap>
                                    {/* Title block */}
                                    <div style={{ flex: "1 1 auto", minWidth: 0 }}>
                                        <div>Top 5 Alarm</div>
                                        <div
                                            style={{
                                                fontSize: "12px",
                                                color: "#666",
                                                fontWeight: "normal",
                                                whiteSpace: "nowrap",
                                                overflow: "hidden",
                                                textOverflow: "ellipsis",
                                            }}
                                        >
                                            {((FilterData?.from_date && FilterData?.to_date) && `${FilterData?.from_date} → ${FilterData?.to_date}`) || `${today}`}
                                        </div>
                                    </div>
                                </Flex>
                                <Tooltip title="Download Chart">
                                    <Button
                                        shape="circle"
                                        onClick={() => downloadChartImage(alarmObj?.report_id)}
                                        size="small"
                                        type="default"
                                    >
                                        <DownloadOutlined />
                                    </Button>
                                </Tooltip>

                            </div>
                        }

                    >
                        <div ref={(el) => (chartRefs.current[alarmObj?.report_id] = el)} style={{ height: 300, overflow: "hidden" }}>

                            {alarmLoading ? <Spin size="large" tip="Loading..." style={{ width: "100%" }} /> : <RenderChart chartObj={alarmObj} chartRefs={chartRefs} />}
                        </div>
                    </Card>

                </Col>

                <Col
                    key="3_mc_chart"
                    xs={24}
                    sm={24}
                    md={12}
                    lg={12}
                    xl={12}
                >

                    <Card
                        style={{
                            border: "1px solid #b3b3b3",
                            boxShadow: "1px 2px 5px 0px #b3b3b3",
                        }}
                        title={
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Flex justify="space-between" align="center" wrap>
                                    {/* Title block */}
                                    <div style={{ flex: "1 1 auto", minWidth: 0 }}>
                                        <div>Top 5 Idle</div>
                                        <div
                                            style={{
                                                fontSize: "12px",
                                                color: "#666",
                                                fontWeight: "normal",
                                                whiteSpace: "nowrap",
                                                overflow: "hidden",
                                                textOverflow: "ellipsis",
                                            }}
                                        >
                                            {((FilterData?.from_date && FilterData?.to_date) && `${FilterData?.from_date} → ${FilterData?.to_date}`) || `${today}`}
                                        </div>
                                    </div>
                                </Flex>
                                <Tooltip title="Download Chart">
                                    <Button
                                        shape="circle"
                                        onClick={() => downloadChartImage(idleObj?.report_id)}
                                        size="small"
                                        type="default"
                                    >
                                        <DownloadOutlined />
                                    </Button>
                                </Tooltip>

                            </div>
                        }

                    >
                        <div ref={(el) => (chartRefs.current[idleObj?.report_id] = el)} style={{ height: 300, overflow: "hidden" }}>
                            {idleLoading ? <Spin size="large" tip="Loading..." style={{ width: "100%" }} /> : <RenderChart chartObj={idleObj} chartRefs={chartRefs} />}
                        </div>
                    </Card>

                </Col >

            </Row >


            {/* FILTER POPUP */}
            < FilterPopup
                open={OpenFilter}
                onClose={HandleCloseFilter}
                machineList={machineList}
                selectedMachineId={selectedMachineId}
            />
        </Card >
    );
}



