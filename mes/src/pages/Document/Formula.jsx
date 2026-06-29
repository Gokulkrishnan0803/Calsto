import { Card, Row, Col } from 'antd'
export default function Formula() {

    const Section = ({ title, formula, description }) => {
        return (
            <div style={{ padding: "20px", border: "1px solid #ddd", borderRadius: "8px", height: "100%" }}>
                <h2>{title}</h2>
                <h3 style={{ color: "#0a6" }}>{formula}</h3>
                <div>{description}</div>
            </div>
        );
    };

    return (
        <Card
            className="app_parent_card"
            title={
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <div className="page_header_title">
                        OEE Calculation Formulas
                    </div>
                </div>
            }
        >
            <Row gutter={[16, 16]}>
                {/* OEE Formula */}
                <Col span={24}>
                    <Section
                        title="OEE Formula"
                        description={
                            <div>
                                <p>To calculate <b>Overall Equipment Effectiveness (OEE)</b>, uses the following formula:</p>
                                <h3 style={{ color: "#0a6" }}>OEE = Availability × Performance × Quality</h3>
                            </div>
                        }
                    />
                </Col>

                {/* Availability */}
                <Col span={8}>
                    <Section
                        title="Availability"
                        formula="Availability = Run Time / Total Production Time"
                        description={
                            <div>
                                <p>Availability measures how much of the production time the machine was actually running.</p>
                                <ul>
                                    <li><b>Run Time:</b> Total Production Time − Down Time</li>
                                    <li><b>Total Production Time :</b> Running time + LoadingUnloading time + Idle time + Error time + Manual Time.</li>
                                    <li><b>Down Time :</b> Idle time + Error time + Manual Time.</li>
                                    <li><b>Run Time :</b> Running time + LoadingUnloading time.</li>
                                </ul>
                            </div>
                        }
                    />
                </Col>

                {/* Performance */}
                <Col span={8}>
                    <Section
                        title="Performance"
                        formula="Performance = Current Count / Target Count"
                        description={
                            <div>
                                <p>Performance measures how fast the machine runs compared to its expected production speed.</p>
                                <ul>
                                    <li><b>Current Count :</b> Total number of units produced (OK + Not OK).</li>
                                    <li><b>Target Count :</b> Estimated units to be produced based on bottleneck machine capacity.</li>
                                </ul>
                            </div>
                        }
                    />
                </Col>

                {/* Quality */}
                <Col span={8}>
                    <Section
                        title="Quality"
                        formula="Quality = Good Count / Total Count"
                        description={
                            <div>
                                <p>Quality measures the proportion of good parts produced.</p>
                                <ul>
                                    <li><b>Good Count :</b> Parts that meet quality standards.</li>
                                    <li><b>Total Count :</b> Good + Defective parts.</li>
                                </ul>
                            </div>
                        }
                    />
                </Col>
            </Row>
        </Card>
    )
}