import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useToast } from '@/hooks/use-toast';

type WebSocketContextType = {
    socket: WebSocket | null;
    isConnected: boolean;
    lastMessage: any;
};

const WebSocketContext = createContext<WebSocketContextType>({
    socket: null,
    isConnected: false,
    lastMessage: null,
});

export function useWebSocket() {
    return useContext(WebSocketContext);
}

export function WebSocketProvider({ children }: { children: React.ReactNode }) {
    const [socket, setSocket] = useState<WebSocket | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [lastMessage, setLastMessage] = useState<any>(null);
    const { toast } = useToast();
    const reconnectTimeoutRef = useRef<NodeJS.Timeout>();

    useEffect(() => {
        const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        const wsUrl = `${protocol}//${window.location.host}/ws`;

        function connect() {
            const ws = new WebSocket(wsUrl);

            ws.onopen = () => {
                console.log("Connected to WebSocket");
                setIsConnected(true);
                setSocket(ws);
            };

            ws.onclose = () => {
                console.log("Disconnected from WebSocket");
                setIsConnected(false);
                setSocket(null);
                // Attempt reconnect after 3 seconds
                reconnectTimeoutRef.current = setTimeout(connect, 3000);
            };

            ws.onerror = (error) => {
                console.error("WebSocket error:", error);
                ws.close();
            };

            ws.onmessage = (event) => {
                try {
                    const message = JSON.parse(event.data);
                    setLastMessage(message);
                    if (message.type === "connection_established") {
                        // Connection confirmed
                    } else if (message.type === "appointment_created") {
                        toast({
                            title: "New Appointment",
                            description: "A new appointment has been booked.",
                        });
                    } else if (message.type === "appointment_updated") {
                        toast({
                            title: "Appointment Update",
                            description: "Your appointment status has changed.",
                        });
                    } else if (message.type === "prescription_created") {
                        toast({
                            title: "New Prescription",
                            description: "A new prescription has been added.",
                        });
                    } else if (message.type === "prescription_updated") {
                        toast({
                            title: "Prescription Update",
                            description: "A prescription has been updated.",
                        });
                    }
                } catch (error) {
                    console.error("Failed to parse WebSocket message:", error);
                }
            };

            return ws;
        }

        const ws = connect();

        return () => {
            ws.close();
            if (reconnectTimeoutRef.current) {
                clearTimeout(reconnectTimeoutRef.current);
            }
        };
    }, [toast]);

    return (
        <WebSocketContext.Provider value={{ socket, isConnected, lastMessage }}>
            {children}
        </WebSocketContext.Provider>
    );
}
