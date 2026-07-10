import React, { useState, useEffect, useMemo } from "react";
import { Popover, Badge, Button, Empty, Spin, Tooltip } from "antd";
import {
    BellOutlined, CheckCircleOutlined, CloseCircleOutlined,
    ClockCircleOutlined, SendOutlined, CheckOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { getFixtureData } from "../../services/api";
dayjs.extend(relativeTime);

const gold = "linear-gradient(135deg, #E9C687 0%, #C9A05C 45%, #9C7A3C 100%)";
const ink = "#17181C";
const slate = "#6B7280";
const border = "#EAE7DF";
const goldTint = "#FBF3E2";
const goldText = "#9C7A3C";

const TYPE_STYLE = {
    raised: { icon: SendOutlined, bg: goldTint, fg: goldText },
    accepted: { icon: CheckCircleOutlined, bg: "#EAF7EE", fg: "#178A3E" },
    rejected: { icon: CloseCircleOutlined, bg: "#FCEAEA", fg: "#B91C1C" },
    due_soon: { icon: ClockCircleOutlined, bg: "#FCEAEA", fg: "#B91C1C" },
};

/* ==================================================================
   API layer — stubbed. Wire to real endpoints:
     GET  /api/notifications           -> list, newest first
     POST /api/notifications/:id/read  -> mark one read
     POST /api/notifications/read-all  -> mark all read
   Pair with a websocket/SSE push in production so the badge updates
   live instead of only on poll/mount.
=================================================================== */
const SEED_NOTIFICATIONS = [


];


const fetchFixtureData = async () => {
    try {
        const res = await getFixtureData();
        const fixtureData = res.data?.data || [];

        const notifications = fixtureData
            .filter(item => item.NewFixture === "Requested")
            .map((item, index) => ({
                id: `api-${item.Id || index}`,
                type: "raised",
                title: "New Fixture Request",
                message: `${item.GID} raised by ${item.Customer}`,
                createdAt: item.CreatedDate,
                read: false,
            }));

        //             const notifications = fixtureData.map((item, index) => ({
        //     id: `api-${item.Id || index}`,
        //     type:
        //         item.NewFixture === "Requested"
        //             ? "raised"
        //             : item.NewFixture === "Accepted"
        //             ? "accepted"
        //             : item.NewFixture === "Rejected"
        //             ? "rejected"
        //             : "info",
        //     title: `Request ${item.NewFixture}`,
        //     message: `${item.GID} - ${item.Customer} (${item.PartName})`,
        //     createdAt: item.CreatedDate,
        //     read: false,
        // }));

        const allNotifications = [
            ...SEED_NOTIFICATIONS,
            ...notifications,
        ];

        console.log(allNotifications);

        // setNotifications(allNotifications);

    } catch (err) {
        message.error("Failed to fetch data");
    }
};



// useEffect(() => {
//     fetchFixtureData();
// }, [])

const notificationApi = {
    list: async () => {
        const res = await getFixtureData();
        const fixtureData = res.data?.data || [];

        return fixtureData.map((item, index) => ({
            id: `api-${item.Id || index}`,
            type:
                item.NewFixture === "Requested"
                    ? "raised"
                    : item.NewFixture === "Accepted"
                    ? "accepted"
                    : item.NewFixture === "Rejected"
                    ? "rejected"
                    : "raised",

            title:
                item.NewFixture === "Requested"
                    ? "New Fixture Request"
                    : item.NewFixture === "Accepted"
                    ? "Request Accepted"
                    : item.NewFixture === "Rejected"
                    ? "Request Rejected"
                    : "Fixture Request",

            message: `${item.GID} - ${item.Customer} (${item.PartName})`,

            createdAt: item.CreatedDate,

            read: false,
        }));
    },

    markRead: async (id) => {
        return true;
    },

    markAllRead: async () => {
        return true;
    },
};

export default function NotificationCenter({ onNavigate }) {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [open, setOpen] = useState(false);

    const load = async () => {
    setLoading(true);

    try {
        const notifications = await notificationApi.list();
        console.log("Notifications:", notifications);
        setItems(notifications);
    } catch (err) {
        console.error(err);
        message.error("Failed to load notifications");
    } finally {
        setLoading(false);
    }
};

    useEffect(() => { load(); }, []);

    const unreadCount = useMemo(() => items.filter((n) => !n.read).length, [items]);

    const handleItemClick = async (item) => {
        if (!item.read) {
            await notificationApi.markRead(item.id);
            setItems((prev) => prev.map((n) => (n.id === item.id ? { ...n, read: true } : n)));
        }
        onNavigate?.(item);
    };

    const handleMarkAllRead = async () => {
        await notificationApi.markAllRead();
        setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    };

    const content = (
        <div style={{ width: 340 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", borderBottom: `1px solid ${border}` }}>
                <span style={{ fontFamily: "'Sora', sans-serif", fontWeight: 700, fontSize: 14.5, color: ink }}>Notifications</span>
                {unreadCount > 0 && (
                    <Button type="text" size="small" icon={<CheckOutlined />} onClick={handleMarkAllRead} style={{ color: goldText, fontSize: 12, fontWeight: 600 }}>
                        Mark all read
                    </Button>
                )}
            </div>

            <Spin spinning={loading}>
                <div style={{ maxHeight: 380, overflowY: "auto" }}>
                    {items.length === 0 && !loading && (
                        <div style={{ padding: "32px 16px" }}><Empty description="No notifications" /></div>
                    )}
                    {items.map((n) => {
                        const style = TYPE_STYLE[n.type] || TYPE_STYLE.raised;
                        const Icon = style.icon;
                        return (
                            <div
                                key={n.id}
                                onClick={() => handleItemClick(n)}
                                style={{
                                    display: "flex", gap: 12, padding: "12px 16px", cursor: "pointer",
                                    borderBottom: "1px solid #F3F1EA", background: n.read ? "#fff" : "#FBF9F4",
                                }}
                            >
                                <div style={{ width: 30, height: 30, borderRadius: "50%", background: style.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                    <Icon style={{ color: style.fg, fontSize: 13 }} />
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                                        <span style={{ fontSize: 13, fontWeight: n.read ? 500 : 700, color: ink }}>{n.title}</span>
                                        {!n.read && <span style={{ width: 6, height: 6, borderRadius: "50%", backgroundImage: gold, flexShrink: 0 }} />}
                                    </div>
                                    <div style={{ fontSize: 12.5, color: slate, marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{n.message}</div>
                                    <div style={{ fontSize: 11, color: "#9AA0AA", marginTop: 3, fontFamily: "'IBM Plex Mono', monospace" }}>{dayjs(n.createdAt).fromNow()}</div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </Spin>
        </div>
    );

    return (
        <Popover
            content={content}
            trigger="click"
            open={open}
            onOpenChange={setOpen}
            placement="bottomRight"
            overlayInnerStyle={{ padding: 0, borderRadius: 14, overflow: "hidden" }}
        >
            <Tooltip title="Notifications">
                <Badge count={unreadCount} size="small" offset={[-2, 2]}>
                    <Button
                        type="text" shape="circle" icon={<BellOutlined style={{ fontSize: 17, color: slate }} />}
                        style={{ width: 38, height: 38, display: "flex", alignItems: "center", justifyContent: "center" }}
                    />
                </Badge>
            </Tooltip>
        </Popover>
    );
}